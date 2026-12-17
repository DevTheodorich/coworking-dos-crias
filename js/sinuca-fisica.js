/* ============================================================
   Física da sinuca: solver determinístico do APA Pool
   (github.com/bryankeeling06-eng/apa-pool, licença MIT, (c) 2026 bryankeeling06-eng).
   Adaptado pro Coworking dos crias: vira script comum (sem módulos), as medidas da
   mesa entram por parâmetro e a "tacada torta" (miscue) não usa sorteio, pra todo
   mundo ver exatamente a mesma jogada.
   Tem efeito de verdade: bola rola ou desliza, efeito alto (segue), baixo (volta),
   lateral (curva e muda o ângulo na tabela).
   ============================================================ */
(function(){
function makePool(PHYSICS, POCKETS, POCKET_IDS){
// PhysicsWorld — deterministic fixed-timestep pool solver (THREE-free).
// Ball state is plain math; the renderer copies pos -> mesh each frame.
//
// Spin model (why follow/draw work "for free"):
//   - Strike sets linear velocity v and angular velocity omega from the cue-tip
//     contact point (impulse J, torque = r x J).
//   - Ball-ball collisions transfer LINEAR momentum along the line of centers but
//     DO NOT touch omega. So after a head-on hit the cue ball's spin survives.
//   - Sliding cloth friction then converts that residual spin into motion:
//       topspin (follow)  -> ball accelerates forward after contact
//       backspin (draw)   -> ball accelerates backward after contact
//       no spin (stun)    -> ball just sits
// This is the real mechanism, so follow/draw need no special-casing.


// ---- tiny vector helpers (avoid THREE dependency in the solver) ----
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const scale = (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const len = (a) => Math.hypot(a.x, a.y, a.z);
const lenXZ = (a) => Math.hypot(a.x, a.z);
const normXZ = (a) => { const l = Math.hypot(a.x, a.z) || 1; return { x: a.x / l, y: 0, z: a.z / l }; };

const UP = { x: 0, y: 1, z: 0 };

class PhysicsWorld {
  constructor() {
    this.balls = [];   // { number, pos, vel, omega, active, pocketed, mesh }
    this.time = 0;
    // shot-event state (also reset in beginShot, initialized defensively)
    this._pocketOf = {};
    this._pocketedThisShot = [];
    this._firstContact = null;
    this._railAfterContact = false;
    this._cueScratch = false;
    this._offTable = [];
    // sound event sink: set to a function (e) => {...} to receive real-time audio
    // events ({type:'strike'|'ball'|'rail'|'pocket'|'scratch', speed, number}).
    this.onSound = null;
  }

  reset(positions) {
    this.balls = [];
    for (const p of positions) {
      this.balls.push({
        number: p.number,
        pos: v(p.x, PHYSICS.BALL_R, p.z),
        vel: v(0, 0, 0),
        omega: v(0, 0, 0),
        active: true,
        pocketed: false,
        mesh: null, // linked by main.js
      });
    }
  }

  cueBall() { return this.balls.find((b) => b.number === 0); }

  // Move a ball (used by ball-in-hand placement + debug). Resets its motion.
  placeBall(number, x, z) {
    const b = this.balls.find((bb) => bb.number === number);
    if (!b) return;
    b.pos = v(x, PHYSICS.BALL_R, z);
    b.vel = v(0, 0, 0); b.omega = v(0, 0, 0);
    b.pocketed = false; b.active = true;
  }

  // Remove a ball from play (respot or leave off) — used by spot-on-foul.
  hideBall(number) {
    const b = this.balls.find((bb) => bb.number === number);
    if (b) { b.pocketed = true; b.active = false; b.vel = v(0,0,0); b.omega = v(0,0,0); }
  }

  remainingGroupCount() {
    let solids = 0, stripes = 0;
    for (const b of this.balls) {
      if (b.pocketed) continue;
      if (b.number >= 1 && b.number <= 7) solids++;
      else if (b.number >= 9 && b.number <= 15) stripes++;
    }
    return { solids, stripes };
  }

  isResting() {
    // A ball is at rest when it isn't translating. Residual pure-vertical spin
    // (english) does not move a ball, so it doesn't keep the shot "live".
    return this.balls.every((b) => b.pocketed || lenXZ(b.vel) < PHYSICS.STOP_SPEED);
  }

  // ---- per-shot event capture (consumed by RulesReferee) ----
  beginShot() {
    this._firstContact = null;       // number of first object ball the cue touched
    this._railAfterContact = false;  // any ball (cue/object) hit a rail post-contact
    this._pocketedThisShot = [];     // numbers pocketed this shot
    this._pocketOf = {};             // number -> pocket id it dropped in
    this._cueScratch = false;
    this._offTable = [];             // numbers that left the playfield
    this._shotResolved = false;
  }

  // events raised from substep; referee reads these after resting
  _onContactCue(number) {
    if (this._firstContact === null) this._firstContact = number;
  }
  _onRailHit() { this._railAfterContact = true; }
  _onPocketed(number) {
    this._pocketedThisShot.push(number);
    if (number === 0) this._cueScratch = true;
    this._emit({ type: 'pocket', number, cue: number === 0 });
  }
  collectShotEvents() {
    return {
      firstContact: this._firstContact,
      railAfterContact: this._railAfterContact,
      pocketed: [...this._pocketedThisShot],
      pocketOf: { ...this._pocketOf },
      cueScratch: this._cueScratch,
      offTable: [...this._offTable],
      eightPocket: this._pocketOf[8] ?? null,
    };
  }

  _emit(e) { if (this.onSound) { try { this.onSound(e); } catch (_) { /* never break physics for audio */ } } }

  // ---- strike the cue ball ----
  // aim: unit dir in xz. power: 0..1. tip: {x,y} normalized offset on cue face.
  strike(aim, power, tip) {
    const cue = this.cueBall();
    if (!cue || !cue.active) return;
    // Guard against NaN/undefined power (a bad caller must never inject NaN into the
    // integrator — NaN velocity makes isResting() loop forever = soft-lock).
    const p = Number.isFinite(power) ? clamp01(power) : 0;
    const speed = PHYSICS.MIN_CUE_SPEED + (PHYSICS.MAX_CUE_SPEED - PHYSICS.MIN_CUE_SPEED) * p;
    const dir = normXZ(aim);
    const forward = v(dir.x, 0, dir.z);
    const right = cross(UP, forward); // perpendicular, "right" of aim

    // miscue: extreme offset -> lose control (we damp the shot + add random spin)
    const offMag = Math.hypot(tip.x, tip.y);
    const miscued = offMag > PHYSICS.MISQUE_R;

    // linear impulse
    const linSpeed = miscued ? speed * 0.55 : speed;
    cue.vel = scale(forward, linSpeed);

    // contact lever arm (ball surface on the -forward side, offset by tip)
    const c = add(scale(forward, -PHYSICS.BALL_R),
      add(scale(right, tip.x * PHYSICS.BALL_R), scale(UP, tip.y * PHYSICS.BALL_R)));
    // impulse vector J (along forward). torque = c x J.
    const J = linSpeed * (miscued ? 0.7 : 1.0); // effective
    const torque = scale(cross(c, forward), J); // c x (J*forward) = J*(c x forward)
    // I = (2/5) m R^2 (SOLID sphere) -> omega += torque * (5/(2 m R^2)); mass=1
    const Iinv = 5 / (2 * PHYSICS.BALL_R * PHYSICS.BALL_R);
    cue.omega = scale(torque, Iinv);

    if (miscued) {
      // miscue: erratic spin, no clean english
      cue.omega.x += Math.sin(tip.x * 91.7) * 3;
      cue.omega.y += Math.sin(tip.y * 57.3) * 3;
      cue.omega.z += Math.cos((tip.x + tip.y) * 43.1) * 3;
    }

    // NOTE: no SQUIRT velocity injection. Side english (tip.x) sets ωy via the lever
    // arm above; the resulting curve comes purely from ω (swerve in integrateBall),
    // not from adding lateral velocity "because the tip was offset".

    cue.active = true;
    cue.pocketed = false;
    this._emit({ type: 'strike', power: p, speed });
  }

  // ---- fixed-step advance; dt is the render frame delta ----
  step(dt) {
    let remaining = Math.min(dt, PHYSICS.MAX_SUBSTEPS_PER_FRAME * PHYSICS.SUBSTEP);
    while (remaining > 1e-6) {
      const h = Math.min(PHYSICS.SUBSTEP, remaining);
      this.substep(h);
      remaining -= h;
      this.time += h;
    }
  }

  substep(h) {
    const balls = this.balls;
    // integrate each ball (friction, gravity holds it on cloth, spin)
    for (const b of balls) {
      if (b.pocketed || !b.active) continue;
      this.integrateBall(b, h);
    }
    // ball-ball collisions
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], c = balls[j];
        if (a.pocketed || c.pocketed || !a.active || !c.active) continue;
        this.collideBalls(a, c);
      }
    }
    // cushions + pockets
    for (const b of balls) {
      if (b.pocketed || !b.active) continue;
      this.cushionAndPocket(b, h);
    }
  }

  // Integrate ONE ball for one substep.
  //
  // Correct billiard model — follow/draw come ENTIRELY from angular velocity ω
  // coupled to the cloth through sliding friction (no tip-based velocity hacks):
  //   - Contact point is at rc = (0, -R, 0) (bottom of the ball on the cloth).
  //   - Slip velocity at contact: u = v + ω × rc. For a pool ball
  //       ω × rc = (R·ωz, 0, -R·ωx)   (ωy is pure SIDE english — no cloth slip)
  //     so forward/back spin (ωz) and left/right roll (ωx) are what the cloth
  //     "feels"; vertical (english, ωy) only curves the path (swerve) and acts at rails.
  //   - While slipping, kinetic friction opposes u. It both decelerates v AND
  //     applies a torque τ = rc × F that changes ω. As ω evolves, the slip shrinks
  //     until u≈0 => the ball is rolling. The DIRECTION of residual spin at the
  //     moment of collision is what makes the cue follow (topspin) or draw (backspin):
  //     friction keeps converting that spin into linear motion after the hit.
  //   - Moment of inertia uses the SOLID-sphere value I = (2/5)mR² (m=1 -> Iinv = 5/2R²).
  integrateBall(b, h) {
    const R = PHYSICS.BALL_R;
    const Iinv = 5 / (2 * R * R);            // solid sphere: I = (2/5) m R^2

    // slip velocity of the contact point (cloth frame)
    const sX = b.vel.x + R * b.omega.z;       // vx + (ω × rc).x
    const sZ = b.vel.z - R * b.omega.x;       // vz + (ω × rc).z
    const slip = Math.hypot(sX, sZ);

    if (slip > PHYSICS.ROLL_THRESH) {
      // ---- SLIDING: kinetic friction opposes slip ----
      const ux = sX / slip, uz = sZ / slip;   // slip direction (unit)
      // linear friction impulse available this substep
      let dv = PHYSICS.MU_SLIDE * PHYSICS.G * h;
      // clamp so we approach rolling WITHOUT overshooting (prevents the old "on ice" runaway)
      const kB = 1 + R * R * Iinv;            // slip-reduction gain (~3.5)
      if (dv * kB > slip) dv = slip / kB;
      // linear: friction pulls velocity opposite the slip
      b.vel.x -= dv * ux;
      b.vel.z -= dv * uz;
      // spin: dω = (rc × F)/I · h, with cloth force F = -μmg·û (mass=1 => -dv·û per step)
      //   rc × (-dv·û) = (R·dv·uz, 0, -R·dv·ux)  -> dω = that · Iinv
      b.omega.x += R * dv * uz * Iinv;
      b.omega.z -= R * dv * ux * Iinv;
      // swerve: pure side english (ωy) curves the path while sliding
      const w = b.omega.y;
      if (Math.abs(w) > 1e-4) {
        const sp = Math.hypot(b.vel.x, b.vel.z) || 1;
        const px = -b.vel.z / sp, pz = b.vel.x / sp;  // unit vector left of motion
        const k = PHYSICS.SWERVE * w * h;
        b.vel.x += px * k; b.vel.z += pz * k;
      }
    } else {
      // ---- ROLLING: enforce the no-slip constraint from v (preserves ωy english) ----
      b.omega.x = b.vel.z / R;   // rolling: sZ = vz - R·ωx = 0  => ωx = vz/R
      b.omega.z = -b.vel.x / R;  // rolling: sX = vx + R·ωz = 0  => ωz = -vx/R
      const vmag = Math.hypot(b.vel.x, b.vel.z);
      if (vmag > 1e-6) {
        const dv = Math.min(vmag, PHYSICS.MU_ROLL * PHYSICS.G * h);
        b.vel.x -= (b.vel.x / vmag) * dv;
        b.vel.z -= (b.vel.z / vmag) * dv;
      }
    }

    // vertical (side) english decays; faster once the ball is nearly stopped so a
    // stationary ball doesn't keep "live" side-spin.
    const decay = Math.hypot(b.vel.x, b.vel.z) < PHYSICS.STOP_SPEED ? 6 : PHYSICS.SPIN_DECAY;
    b.omega.y *= Math.max(0, 1 - decay * h);

    // integrate position
    b.pos.x += b.vel.x * h;
    b.pos.z += b.vel.z * h;

    // rest snap: only when genuinely at rest (low linear speed AND low slip). Must
    // NOT zero spin while still sliding with backspin (draw needs it to push back).
    if (Math.hypot(b.vel.x, b.vel.z) < PHYSICS.STOP_SPEED && slip < PHYSICS.ROLL_THRESH) {
      b.vel.x = 0; b.vel.z = 0;
      b.omega.x = 0; b.omega.y = 0; b.omega.z = 0;
    }
  }

  // Live debug snapshot for the on-screen HUD (cue omega, sliding/rolling, referee events).
  debugState() {
    const cue = this.cueBall();
    const R = PHYSICS.BALL_R;
    let slip = 0, sliding = false;
    if (cue && !cue.pocketed) {
      const sX = cue.vel.x + R * cue.omega.z;
      const sZ = cue.vel.z - R * cue.omega.x;
      slip = Math.hypot(sX, sZ);
      sliding = slip > PHYSICS.ROLL_THRESH;
    }
    return {
      omega: cue ? { x: cue.omega.x, y: cue.omega.y, z: cue.omega.z } : { x: 0, y: 0, z: 0 },
      slip, sliding,
      firstContact: this._firstContact,
      railAfterContact: this._railAfterContact,
      pocketed: [...this._pocketedThisShot],
    };
  }


  collideBalls(a, c) {
    // emit cue->object first-contact events for the referee
    const d = sub(c.pos, a.pos);
    const dist = lenXZ(d);
    const min = PHYSICS.BALL_D;
    if (dist >= min || dist < 1e-6) return;
    // (correção Coworking: só conta o primeiro toque quando as bolas encostam de verdade)
    if (a.number === 0 && c.number !== 0) this._onContactCue(c.number);
    else if (c.number === 0 && a.number !== 0) this._onContactCue(a.number);
    const n = { x: d.x / dist, y: 0, z: d.z / dist };
    // separate
    const overlap = (min - dist) / 2;
    a.pos = add(a.pos, scale(n, -overlap));
    c.pos = add(c.pos, scale(n, overlap));
    // relative normal velocity
    const van = dot(a.vel, n);
    const vcn = dot(c.vel, n);
    const rel = van - vcn;
    if (rel <= 0) return; // separating
    const e = PHYSICS.BALL_REST;
    // equal mass: exchange normal components with restitution (tangential kept)
    const ja = (-(1 + e) / 2) * rel;
    const jc = ((1 + e) / 2) * rel;
    a.vel = add(a.vel, scale(n, ja));
    c.vel = add(c.vel, scale(n, jc));
    // NOTE: omega is intentionally NOT modified -> residual spin drives follow/draw.
    // (throw from sidespin can be added here later.)
    if (rel > 3) this._emit({ type: 'ball', speed: rel }); // clack; ignore tiny taps
  }

  cushionAndPocket(b, h) {
    const R = PHYSICS.BALL_R;
    // pocket capture first: ball drops once its center enters the mouth (jaw).
    // We also require a minimal inward component so a ball merely skimming the
    // lip doesn't vanish, but a ball whose center is well inside the mouth drops
    // unconditionally (that's "center crossed the jaw plane").
    for (let pi = 0; pi < POCKETS.length; pi++) {
      const p = POCKETS[pi];
      const dx = b.pos.x - p.x, dz = b.pos.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < p.r) {
        // "toward" = velocity dot (vector from ball TO pocket center). Positive
        // means the ball is heading INTO the mouth — from ANY direction (along a
        // single rail, diagonally, etc.), so corners that were approached
        // axis-aligned no longer bounce back out.
        const toward = b.vel.x * (-dx) + b.vel.z * (-dz);
        // Drop the ball when its center is committed deep in the mouth (d<0.55r),
        // or when it is moving inward fast enough (toward > POCKET_DROP_V). A ball
        // moving AWAY (toward<0) is never pocketed here — it must reach a cushion
        // or the 0.55r core, which fixes the old "fast ball bounces back out".
        if (d < p.r * 0.55 || toward > PHYSICS.POCKET_DROP_V) {
          b.pocketed = true;
          b.active = false;
          b.vel = v(0, 0, 0);
          b.omega = v(0, 0, 0);
          this._pocketOf[b.number] = POCKET_IDS[pi];
          this._onPocketed(b.number);
          return;
        }
      }
    }
    // OFF-TABLE: ball center passed a rail line by more than a ball radius and
    // was NOT captured by a pocket -> it flew off the table (foul).
    const offX = Math.abs(b.pos.x) - (PHYSICS.PLAY_W / 2 + R);
    const offZ = Math.abs(b.pos.z) - (PHYSICS.PLAY_H / 2 + R);
    if (offX > 0 || offZ > 0) {
      b.pocketed = true; b.active = false;
      b.vel = v(0, 0, 0); b.omega = v(0, 0, 0);
      if (!this._offTable.includes(b.number)) this._offTable.push(b.number);
      return;
    }
    // cushions (reflect when center passes bound, but only between pocket gaps)
    const hx = PHYSICS.PLAY_W / 2 - R; // 44 - R
    const hz = PHYSICS.PLAY_H / 2 - R; // 22 - R
    const rest = this.cushionRest(lenXZ(b.vel));

    // X rails (left/right), gaps near corners + side? sides are on Z rails only.
    if (b.pos.x > hx) {
      if (this.inRailGap(b.pos.z, 'side')) { b.pos.x = hx; }
      else { b.pos.x = hx; this.reflect(b, 'x', rest); this._railIfContacted(); }
    } else if (b.pos.x < -hx) {
      if (this.inRailGap(b.pos.z, 'side')) { b.pos.x = -hx; }
      else { b.pos.x = -hx; this.reflect(b, 'x', rest); this._railIfContacted(); }
    }
    // Z rails (top/bottom), gaps near corners + side pockets at z=±22,x~0
    if (b.pos.z > hz) {
      if (this.inRailGap(b.pos.x, 'long')) { b.pos.z = hz; }
      else { b.pos.z = hz; this.reflect(b, 'z', rest); this._railIfContacted(); }
    } else if (b.pos.z < -hz) {
      if (this.inRailGap(b.pos.x, 'long')) { b.pos.z = -hz; }
      else { b.pos.z = -hz; this.reflect(b, 'z', rest); this._railIfContacted(); }
    }
  }

  _railIfContacted() {
    if (this._firstContact !== null) this._railAfterContact = true;
  }

  // skip reflection in the gap region near a pocket so the ball can drop
  inRailGap(coord, rail) {
    const cg = PHYSICS.CORNER_GAP, sg = PHYSICS.SIDE_GAP;
    if (rail === 'long') { // gaps at x=0 (side) and x=±44 (corners)
      return Math.abs(coord) < sg || Math.abs(Math.abs(coord) - PHYSICS.PLAY_W / 2) < cg;
    } else { // 'side' short rails at z=±22: gaps only at corners (x=±44)
      return Math.abs(Math.abs(coord) - PHYSICS.PLAY_H / 2) < cg;
    }
  }

  cushionRest(speed) {
    const t = Math.min(1, speed / PHYSICS.CUSHION_REST_VREF);
    return PHYSICS.CUSHION_REST_BASE + (PHYSICS.CUSHION_REST_MAX - PHYSICS.CUSHION_REST_BASE) * t;
  }

  reflect(b, axis, rest) {
    if (axis === 'x') {
      const vn = b.vel.x;
      b.vel.x = -vn * rest;
      // RAIL ENGLISH: vertical spin alters tangential (z) speed
      b.vel.z += PHYSICS.RAIL_ENGLISH * b.omega.y * Math.sign(vn || 1);
      b.omega.y *= 0.9; // some spin lost to rail
      if (Math.abs(vn) > 4) this._emit({ type: 'rail', speed: Math.abs(vn) });
    } else {
      const vn = b.vel.z;
      b.vel.z = -vn * rest;
      b.vel.x += PHYSICS.RAIL_ENGLISH * b.omega.y * Math.sign(vn || 1);
      b.omega.y *= 0.9;
      if (Math.abs(vn) > 4) this._emit({ type: 'rail', speed: Math.abs(vn) });
    }
  }
}

function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

return new PhysicsWorld();}
// valores do APA Pool (polegadas e segundos); forTable() ajusta pra mesa do jogo
const BASE={CUSHION_REST_BASE:0.75,CUSHION_REST_MAX:0.92,CUSHION_REST_VREF:120,POCKET_DROP_V:4,G:386.0,MU_SLIDE:0.20,MU_ROLL:0.12,BALL_REST:0.95,SPIN_DECAY:0.6,
  ROLL_THRESH:0.04,STOP_SPEED:3.0,STOP_SPIN:0.8,MAX_CUE_SPEED:165,MIN_CUE_SPEED:6,SQUIRT:0.045,SWERVE:0.05,RAIL_ENGLISH:0.05,MISQUE_R:0.62,TIP_MAX:0.92,SUBSTEP:1/240,MAX_SUBSTEPS_PER_FRAME:40};
// mesa do jogo: largura PW (eixo u), comprimento PL (eixo v), raio da bola BR. Escala: a largura vira 44 polegadas.
// Eixos: x do solver = v do jogo (comprido), z do solver = u do jogo.
function forTable(PW,PL,BR,opt){const S=44/PW,P=Object.assign({},BASE,{PLAY_W:PL*S,PLAY_H:44,BALL_R:BR*S,BALL_D:2*BR*S,CORNER_GAP:3.6,SIDE_GAP:3.8,POCKET_CORNER_R:2.9,POCKET_SIDE_R:3.1},opt||{});
  const cx=P.PLAY_W/2,cz=P.PLAY_H/2;
  const POCKETS=[{x:-cx,z:-cz,r:P.POCKET_CORNER_R+1},{x:cx,z:-cz,r:P.POCKET_CORNER_R+1},{x:-cx,z:cz,r:P.POCKET_CORNER_R+1},{x:cx,z:cz,r:P.POCKET_CORNER_R+1},{x:0,z:-cz-2,r:P.POCKET_SIDE_R+1},{x:0,z:cz+2,r:P.POCKET_SIDE_R+1}];
  const w=makePool(P,POCKETS,['corner_tl','corner_tr','corner_bl','corner_br','side_t','side_b']);w.S=S;w.P=P;return w}
window.PoolPhysics={makePool,forTable};
})();
