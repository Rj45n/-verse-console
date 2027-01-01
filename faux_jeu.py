"""Simule le service de télémétrie du jeu : mode démo et tests."""
import math, sys, threading, time
from concurrent import futures
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "gen"))
import grpc
from sc.game.telemetry.v1 import api_pb2 as api, api_pb2_grpc as api_grpc, types_pb2 as t

ACTIONS = [("v_master_mode_set_scm", "vehicle_flight", False), ("v_master_mode_set_stealth", "vehicle_flight", False), ("v_master_mode_set_nav", "vehicle_flight", False),
           ("v_ifcs_reset_gmeter_max", "vehicle_flight", False), ("v_invoke_ping", "vehicle_scanning", True),
           ("demo_landing_gear", "vehicle_flight", False), ("demo_lights", "vehicle_cockpit", False), ("demo_blocked", "vehicle_cockpit", False)]

CONTRATS = [{"titre": "Fin de la prise de contrôle", "donneur": "Eckhart Security", "etat": "COMPLETED", "objectifs": []},
            {"titre": "Livraison pour Shubin", "donneur": "Shubin Interstellar", "etat": "", "objectifs": [{"texte": "Récupérer les caisses", "fait": True}, {"texte": "Livrer 3/5 caisses", "fait": False}]},
            {"titre": "Retirer les forces hostiles", "donneur": "Eckhart Security", "etat": "", "objectifs": [{"texte": "Rejoindre le site minier", "fait": False}]}]

# Commandes réelles du jeu -> champ simulé qu'elles inversent
BASCULES = {"v_ifcs_vector_decoupling_toggle": "ifcs_coupled", "v_ifcs_toggle_esp": "ifcs_esp", "v_ifcs_stability_toggle": "ifcs_stability",
            "v_ifcs_gravity_compensation_toggle": "ifcs_gravity_compensation", "v_ifcs_core_toggle": "ifcs_core", "v_power_toggle_thrusters": "engines",
            "v_power_toggle_shields": "shield_generators", "v_power_toggle_weapons": "weapons", "v_power_toggle": "powerplants", "v_weapon_staggered_fire_toggle": "staggered_fire", "v_weapon_gimbals_state_toggle": "gimbals_locked", "v_light_amplification_toggle": "flight_light_amplification"}
# Commandes explicites : (champ, valeur voulue)
FIXES = {"v_ifcs_vector_decoupling_off": ("ifcs_coupled", True), "v_ifcs_vector_decoupling_on": ("ifcs_coupled", False),
         "v_ifcs_gravity_compensation_on": ("ifcs_gravity_compensation", True), "v_ifcs_gravity_compensation_off": ("ifcs_gravity_compensation", False)}
ACTIONS += [(a, "vehicle_flight", False) for a in ("v_flight_advanced_hud_toggle", *BASCULES, *FIXES, "v_lights", "v_toggle_landing_system", "mobiglas",
            "v_flightready", "v_atc_request", "v_toggle_all_doors", "v_master_mode_cycle", "v_set_quantum_mode", "v_toggle_qdrive_engagement", "v_set_guns_mode", "v_set_scan_mode", "v_set_flight_mode",
            "v_starmap", "toggle_flashlight", "toggleEquipHelmet", "visor_wipe", "v_ifcs_speed_limiter_toggle")]

EQUIPEMENT = [("armor_helmet", "srvl_armor_heavy_helmet_01_01_gld"), ("armor_torso", "srvl_armor_heavy_core_01_01_gld"), ("armor_arms", "srvl_armor_heavy_arms_01_01_gld"),
              ("armor_legs", "srvl_armor_heavy_legs_01_01_gld"), ("armor_undersuit", "rsi_deckcrew_undersuit_01_01_01"), ("backpack", "cds_combat_heavy_backpack_01_01_01"),
              ("wep_stocked_3", "behr_rifle_ballistic_01"), ("wep_sidearm", "ksar_pistol_ballistic_01"), ("medpen_attach_1", "crlf_consumable_healing_01"), ("medpen_attach_2", "crlf_consumable_healing_01")]


class FauxJeu(api_grpc.GameTelemetryServiceServicer):
    def __init__(self, phrase):
        self.phrase, self.debut, self.a_pied, self.recues, self.dernier = phrase, time.time(), False, [], {}
        self.sante, self.inverses = 0.86, set()
        self.mode, self.train, self.feux, self.poste = t.VEHICLE_MASTER_MODE_SCM, False, True, t.ACTOR_OPERATOR_MODE_FLIGHT

    def garde(self, ctx):
        if dict(ctx.invocation_metadata()).get("authorization") != "Bearer " + self.phrase:
            ctx.abort(grpc.StatusCode.UNAUTHENTICATED, "bad passphrase")

    def TelemetryStream(self, req, ctx):
        self.garde(ctx)
        n = 0
        while ctx.is_active():
            n += 1
            yield self.trame(n)
            time.sleep(0.05)

    def ListTriggerableActions(self, req, ctx):
        self.garde(ctx)
        return api.ListTriggerableActionsResponse(actions=[api.TriggerableAction(action_name=a, category=c, holdable=h) for a, c, h in ACTIONS])

    def TriggerGameAction(self, req, ctx):
        self.garde(ctx)
        R = api.TriggerGameActionResponse
        dispo = {a: h for a, _, h in ACTIONS}
        if req.action_name not in dispo:
            return R(status=api.TRIGGER_GAME_ACTION_STATUS_UNKNOWN_ACTION)
        if req.hold_ms and not dispo[req.action_name]:
            return R(status=api.TRIGGER_GAME_ACTION_STATUS_HOLD_NOT_ALLOWED)
        if req.action_name == "demo_blocked":
            return R(status=api.TRIGGER_GAME_ACTION_STATUS_FILTERED)
        if time.time() < self.dernier.get(req.action_name, 0):
            return R(status=api.TRIGGER_GAME_ACTION_STATUS_RATE_LIMITED)
        self.dernier[req.action_name] = time.time() + max(0.2, req.hold_ms / 1000)
        self.recues.append((req.action_name, req.hold_ms))
        if req.action_name.endswith("_scm"): self.mode = t.VEHICLE_MASTER_MODE_SCM
        if req.action_name.endswith("_set_nav"): self.mode = t.VEHICLE_MASTER_MODE_NAVIGATION
        if req.action_name.endswith("_stealth"): self.mode = t.VEHICLE_MASTER_MODE_STEALTH
        if req.action_name in ("demo_landing_gear", "v_toggle_landing_system"): self.train = not self.train
        if req.action_name in ("demo_lights", "v_lights"): self.feux = not self.feux
        poste = {"v_set_quantum_mode": "QUANTUM_NAVIGATION", "v_set_flight_mode": "FLIGHT", "v_set_guns_mode": "COMBAT", "v_set_scan_mode": "SCANNING"}.get(req.action_name)
        nav = self.mode == t.VEHICLE_MASTER_MODE_NAVIGATION
        if poste and not (poste == "FLIGHT" and not nav or poste in ("COMBAT", "QUANTUM_NAVIGATION") and nav != (poste[0] == "Q")):  # accepté sans effet dans le mauvais mode, comme le vrai jeu
            self.poste = getattr(t, "ACTOR_OPERATOR_MODE_" + poste)
        if req.action_name == "v_flight_advanced_hud_toggle": self.inverses ^= {"advanced_hud_enabled_" + ("nav" if nav else "scm")}  # un réglage par mode
        if req.action_name in BASCULES: self.inverses ^= {BASCULES[req.action_name]}
        if req.action_name in FIXES:  # les deux champs sont actifs au départ
            champ, voulu = FIXES[req.action_name]
            (self.inverses.discard if voulu else self.inverses.add)(champ)
        return R(status=api.TRIGGER_GAME_ACTION_STATUS_OK)

    def trame(self, n):
        s = time.time() - self.debut
        o = lambda p, a=0.0, b=1.0: a + (b - a) * (0.5 + 0.5 * math.sin(s / p))
        f = api.TelemetryStreamResponse()
        f.header.sequence, f.header.game_time_unix_ms = n, int(time.time() * 1000)
        g = f.game
        g.state, g.game_mode = t.GAME_STATE_IN_GAME, "SC_Default"
        g.debug.fps, g.debug.frame_time_ms, g.debug.gpu_ms = o(5, 70, 95), 12, 10
        g.debug.vram.used_mb, g.debug.vram.budget_mb = 9200, 15400
        g.debug.network.ping_ms, g.debug.server.fps, g.debug.shard_name = o(7, 28, 44), 27.5, "demo-shard"
        v, e, x = f.actor.vitals, f.actor.state, f.actor.environment
        for nom, val, mx in (("health", 92, 100), ("oxygen", 98, 100), ("hunger", 61, 100), ("thirst", 34, 100), ("body_temperature", 36.8, 42)):
            getattr(v, nom).current, getattr(v, nom).max = val, mx
        v.heart_rate, v.gravity, v.pressure = o(4, 72, 96), 0.4, 0.8
        x.external_temperature, x.breathable_atmosphere = -12, False
        e.uec_balance, e.player_name, e.crime_stat = 1284500, "PiloteDemo", 1
        e.uec_balance += 45000 * int((s + 18) // 60)  # une livraison payée à chaque arrivée
        # Boucle d'une minute : préparation à Daymar, voyage quantum, arrivée à Hurston
        c = s % 60
        voyage, arrive = 15 <= c < 40, c >= 40
        lieux = [("stanton", "Stanton")]
        if not voyage:
            lieux += [("hurston", "Hurston")] if arrive else [("crusader", "Crusader"), ("daymar", "Daymar")]
        for i, d in lieux:
            e.location.hierarchy.add(id=i, display_name=d)
        e.location.jurisdiction.display_name = "Crusader Industries"
        e.tracked_contract.revision = 1
        if n == 1:
            d = e.tracked_contract.details
            d.title, d.giver_name = "Livraison pour Shubin", "Shubin Interstellar"
            d.current_objective.text = "Livrer 3/5 caisses"
            d.objectives_completed, d.objectives_total = 1, 3
            f.events.events.add(type=t.GameEvent.GAME_EVENT_TYPE_ACTOR_ENTER_SEAT)
        if self.a_pied:
            e.locomotion = t.ACTOR_LOCOMOTION_STATE_ON_FOOT
            return f
        e.locomotion, e.crew_role, e.operator_mode = t.ACTOR_LOCOMOTION_STATE_SEATED, t.ACTOR_CREW_ROLE_PILOT, self.poste
        k = f.vehicle.state
        k.name, k.class_name, k.manufacturer, k.type = "Drake Cutlass Black", "DRAK_Cutlass_Black", "Drake Interplanetary", t.VEHICLE_TYPE_SPACESHIP
        k.lights_enabled, k.health = self.feux, self.sante
        k.doors.open_state, k.doors.lock_state = t.VehicleDoorState.DOOR_OPEN_STATE_CLOSED, t.VehicleDoorState.DOOR_LOCK_STATE_LOCKED
        i = k.flight.instruments
        i.speed, i.hydrogen_fuel, i.quantum_fuel, i.heading = o(6, 90, 225), 0.72 - s % 1200 / 2400, 0.41, (s * 4) % 360
        i.g_meter.current, i.g_meter.max, i.altitude, i.radar_altitude = o(3, 0.4, 5), 7.2, o(20, 900, 4200), o(20, 400, 3700)
        i.vertical_speed_indicator, i.atmospheric_density = 40 * math.cos(s / 20), 0.21
        if c < 8:  # posé
            i.speed, i.radar_altitude, i.vertical_speed_indicator = 0, 5, 0
        elif c >= 50:  # descente finale, contact à 0,8 m/s
            u = 60 - c
            i.speed, i.radar_altitude, i.vertical_speed_indicator = 2 + 3 * u, 5 + 0.8 * u + 0.45 * u * u, -0.8 - 0.9 * u
        i.boost.reserves, i.boost.output, i.boost.engaged = o(8, 0.15, 1), 0, False
        k.flight.state.gear = t.VEHICLE_COMPONENT_DEPLOYMENT_STATE_DEPLOYED if self.train != (c < 10 or c >= 48) else t.VEHICLE_COMPONENT_DEPLOYMENT_STATE_RETRACTED
        k.flight.state.is_landed = c < 8
        r = k.flight.settings
        for d in r.DESCRIPTOR.fields:
            if d.message_type:
                getattr(r, d.name).enabled = d.name != "ifcs_wind_compensation"
                getattr(r, d.name).active = d.name in ("ifcs_coupled", "ifcs_g_safe", "ifcs_core", "ifcs_stability", "ifcs_gravity_compensation")
        for d in k.power.DESCRIPTOR.fields:
            setattr(k.power, d.name, d.name != "gravity_generators")
        for d in k.annunciators.DESCRIPTOR.fields:
            setattr(k.annunciators, d.name, 1)
        k.annunciators.cool, k.annunciators.shld = 3, 6
        if 46 <= c < 51: k.annunciators.misl = 5
        k.shields.level = 0.66
        k.shields.faces.extend([0.9, 0.45, 0.75, o(5, 0.5, 0.9)])
        k.master_mode.mode, k.master_mode.spooled = self.mode, True
        q = k.quantum_travel
        q.state = t.QUANTUM_TRAVEL_STATE_TRAVELING if voyage else t.QUANTUM_TRAVEL_STATE_COOLDOWN if arrive else t.QUANTUM_TRAVEL_STATE_ALIGNING
        if not arrive:
            q.spool_ratio, q.calibration_ratio, q.destination.display_name = min(1, c / 12), min(1, c / 15), "Hurston"
        if voyage:
            q.eta_seconds, q.remaining_distance_m = 40 - c, 31888e6 * (40 - c) / 25
        w = f.weapons
        w.preset_name, w.settings.staggered_fire = "Toutes les armes", True
        w.weapons.add(name="CF-337 Panther Repeater", is_powered=True, ready_to_fire=True, contained_in_preset=True)
        w.weapons.add(name="Tarantula GT-870 Mk3", is_powered=True, ready_to_fire=False, contained_in_preset=True)
        w.countermeasures.add(type=1, amount=24)
        w.countermeasures.add(type=2, amount=6)
        for champ in self.inverses:
            for bloc in (r, k.power, w.settings):
                if champ in bloc.DESCRIPTOR.fields_by_name:
                    cible, nom = (bloc, champ) if isinstance(getattr(bloc, champ), bool) else (getattr(bloc, champ), "active")
                    setattr(cible, nom, not getattr(cible, nom))
        if "ifcs_coupled" in self.inverses:  # comme le vrai jeu : une option coupée est déclarée indisponible
            for nom in ("ifcs_coupled", "ifcs_gravity_compensation", "ifcs_g_safe"):
                getattr(r, nom).enabled = getattr(r, nom).active = False
        return f


def histoire():
    """Quelques morts et vaisseaux inventés, pour la démonstration."""
    t = int(time.time())
    combat = [[-i, 92 if i > 3 else 40, 98, max(0, min(86, 20 + i * 2)), max(0, min(100, i * 3 - 60)), 180 + 3 * i] for i in range(60, -1, -1)]
    air = [[-i, 92 if i > 14 else round(92 * i / 14), max(0, round((i - 12) * 1.1)), None, None, None] for i in range(60, -1, -1)]
    mort = lambda age, **k: {"t": t - age, "direct": 1, "lieu": [], "vaisseau": "", "corps": "ON_FOOT", "indice": "", "terre": 0, "points": [], **k}
    navire = lambda nom, s, vol, sauts, age: {"nom": nom, "s": s, "vol": vol, "sauts": sauts, "vu": t - age}
    return {"morts": [mort(5400, lieu=["Crusader", "Daymar"], vaisseau="Anvil Arrow", corps="SEATED", points=combat), mort(93000, lieu=["Hurston", "Aberdeen"], indice="oxygene", terre=14, points=air), mort(180000, direct=0)],
            "pertes": [{"id": "1", "t": t - 5400, "classe": "ANVL_Arrow", "raison": "Collision", "par": "moi"}],
            "vaisseaux": {"DRAK_Cutlass_Black": navire("Drake Cutlass Black", 41200, 30100, 38, 60), "ANVL_Arrow": navire("Anvil Arrow", 9800, 9100, 4, 5400), "GRIN_ROC": navire("Greycat ROC", 5300, 0, 0, 260000)}}


def demarrer(phrase, port=0):
    jeu = FauxJeu(phrase)
    s = grpc.server(futures.ThreadPoolExecutor(8))
    api_grpc.add_GameTelemetryServiceServicer_to_server(jeu, s)
    port = s.add_insecure_port(f"127.0.0.1:{port}")
    s.start()
    s.jeu = jeu
    return s, port
