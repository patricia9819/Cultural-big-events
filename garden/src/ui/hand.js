// 搬造景：把一件造景拿在手上，跟著游標走，放到草地上喜歡的地方
// 兩種拿法：drag 按住它直接拖（觸控是長按）；carry 從吊牌或造景小物裡拿起來，跟著游標走，點一下放好
import * as THREE from 'three';
import { DECOR, BED_NAME } from '../game/rules.js';
import { bouquet } from '../game/bouquets.js';
import { RIN, ROUT, circles, facing, fit } from '../game/lawn.js';
import { BED_ANG } from '../world/beds.js';
import { clamp } from '../core/util.js';

const _v = new THREE.Vector3(), PI = Math.PI, FAR = 1.25;
export const TURN = PI / 4; // 一次轉 45 度，滾輪一格 15 度

export class Hand {
  constructor(app) { this.app = app; this.h = null; }
  get id() { return this.h ? this.h.id : null; }
  get drag() { return !!this.h && this.h.how === 'drag'; }
  get carry() { return !!this.h && this.h.how === 'carry'; }
  // 地面上的一點在畫面的哪裡
  px(x, z) { const p = this.app.project(_v.set(x, 0, z)); return [p.x, p.y]; }
  // 其他造景的占地
  others(id) { const D = this.app.world.decor; return this.app.game.things().filter((d) => d.id !== id).flatMap((d) => circles(d.x, d.z, facing(d.x, d.z, d.turn), D.foot(d.id))); }
  // 拿起來。x, y 是按住它的位置（carry 不用給）
  lift(id, how, x, y) {
    const { app } = this, g = app.game, rig = app.world.rig, D = app.world.decor, was = g.thing(id), a = clamp(rig.ty, -1.1, 1.1), h = (this.h = { id, how, was, turn: was ? was.turn : 0, foot: D.foot(id), others: this.others(id), x: was ? was.x : Math.sin(a) * 8.4, z: was ? was.z : -Math.cos(a) * 8.4, bed: was ? was.bed : 0, free: true, run: 0, dwell: 0, acc: 0 }); h.wx = h.x; h.wz = h.z;
    if (!was) { this._fit(); D.put(id, h.x, h.z, facing(h.x, h.z, h.turn)); } const s = D.get(id); D.hold(id, h.x, h.z, facing(h.x, h.z, h.turn));
    if (how === 'drag') { const p = this.px(h.x, h.z); h.off = [p[0] - x, p[1] - y]; h.m = h.m0 = [x, y]; h.p = p; h.free = false; rig.aim(s, rig.up); } else { rig.tz = 0; rig.aim(s, rig.level === 'beds' ? rig.tilt(s.h + 0.34, 4.7) : 0); }
    app.snd.sfx('lift'); app.root.classList.add('holding'); app.ui.closeTag(); app.ui.hover(null); app.wake(2);
  }
  // 觸控：手指按到正拿著的那一件，就能直接拖
  grip(x, y) { const h = this.h, p = this._now(); h.off = [p[0] - x, p[1] - y]; h.m = h.m0 = [x, y]; h.p = p; h.free = false; h.grip = true; }
  _now() { const h = this.h; return h.free ? this.px(h.x, h.z) : h.p; }
  // 游標移動
  move(x, y) {
    const h = this.h, m = h.m; h.m = [x, y]; if (h.how === 'drag' || h.grip) h.p = [x + h.off[0], y + h.off[1]];
    else { // 剛拿起來時維持原本的距離，走著走著就到游標底下
      if (!m) return; h.run += Math.hypot(x - m[0], y - m[1]); if (!h.off) { if (h.run < 8) return; const p = this._now(); h.off = [p[0] - x, p[1] - y]; h.run = 0; h.armed = false; h.m0 = [x, y]; } const k = Math.max(0, 1 - h.run / 260); h.p = [x + h.off[0] * k, y + h.off[1] * k];
    } h.free = false; h.dirty = true;
  }
  // 直接指定要放的地方（觸控點一下草地）
  to(x, y) { const h = this.h; h.p = [x, y]; h.free = false; this._aim(); }
  leave() { if (this.carry) this.h.m = null; }
  // 畫面上的位置 → 草地上的位置。超出草地時停在邊緣
  _aim() {
    const h = this.h, c = this.app.world.cam, o = c.position; _v.set((h.p[0] / this.app.W) * 2 - 1, 1 - (h.p[1] / this.app.H) * 2, 0.5).unproject(c).sub(o); const l = Math.hypot(_v.x, _v.z) || 1e-6, dx = _v.x / l, dz = _v.z / l, k = _v.y / l, b = o.x * dx + o.z * dz, C = o.x * o.x + o.z * o.z, at = (R) => -b + Math.sqrt(Math.max(0, b * b - C + R * R)), hi = at(ROUT - 0.05), s = k < -1e-4 ? clamp(-o.y / k, at(RIN + 0.05), hi) : hi;
    h.wx = o.x + dx * s; h.wz = o.z + dz * s; this._fit();
  }
  _fit() { const h = this.h, q = fit(h.wx, h.wz, h.turn, h.foot, h.others); if (q) { h.x = q.x; h.z = q.z; h.bed = q.bed; } h.dirty = false; this.app.world.decor.hold(h.id, h.x, h.z, facing(h.x, h.z, h.turn)); }
  // 轉向
  turn(a) { const h = this.h; h.turn = Math.atan2(Math.sin(h.turn + a), Math.cos(h.turn + a)); this._fit(); this.app.snd.sfx('click'); this.app.wake(1.5); }
  wheel(d) { const h = this.h; h.acc = h.acc * d < 0 ? d : h.acc + d; if (Math.abs(h.acc) < 30) return; this.turn((Math.sign(h.acc) * PI) / 12); h.acc = 0; this.app.game.s.tips.turn = 1; }
  // 鍵盤：往遠處或近處挪一點；左右換花圃時，造景跟著鏡頭走
  nudge(d) { const h = this.h; h.p = this._now(); h.free = false; h.p = [h.p[0], clamp(h.p[1] + d, this.app.H * 0.15, this.app.H * 0.9)]; h.dirty = true; this.app.wake(1); }
  follow() { const h = this.h; h.p = this._now(); h.free = false; }
  tick(d) {
    const h = this.h, { app } = this, rig = app.world.rig; if (!h || rig.busy) return; const m = h.m, z = clamp(app.W * 0.08, 26, 100), L = m ? m[0] : z, R = m ? app.W - m[0] : z, dir = L < z ? -1 : R < z ? 1 : 0;
    // 靠近畫面左右邊緣停一下，鏡頭就往那邊轉
    if (!dir) h.armed = true; else if (!h.armed && h.m0 && (m[0] - h.m0[0]) * dir > 14) h.armed = true; h.dwell = dir && h.armed && !h.free ? h.dwell + d : 0; if (h.dwell > 0.28 && (dir < 0 ? rig.ty > -FAR : rig.ty < FAR)) rig.turn(dir * d * (0.24 + 0.56 * clamp(1 - Math.min(L, R) / z)) * clamp((h.dwell - 0.28) * 3));
    if (!h.free && (h.dirty || rig.moving)) this._aim();
  }
  // 放下
  put() {
    const h = this.h; if (!h) return; const { app } = this, g = app.game, b = bouquet(g, h.id), eff = b ? '喜歡這些花的客人會更常來' : DECOR[h.id].eff, name = app.thingName(h.id), w = h.was, moved = !w || Math.hypot(h.x - w.x, h.z - w.z) > 0.01 || Math.abs(h.turn - w.turn) > 0.01, t = g.s.tips; this._end(true); app.quiet = h.id; if (moved && !g.putThing(h.id, h.x, h.z, h.turn)) return app.setMode(null);
    if (!w || w.bed !== h.bed) { const tip = !w && !t.move; t.move = 1; app.ui.toast(app.thingPic(h.id), w ? `${name}搬到${BED_NAME[h.bed]}後方了：${eff}` : `${name}擺好了：${eff}${tip ? '。想換位置，隨時可以再拖曳它' : ''}`, 4600); } if (moved && w) t.moved = (t.moved || 0) + 1; if (h.how === 'carry') app.setMode(null); app.refresh();
  }
  // 不放了：回到原來的地方（新買的先收起來）
  cancel() { if (!this.h) return; this._end(); this.app._sync(true); }
  // look：放好以後，焦點在它身上多留一會兒
  _end(look) { const { app } = this, rig = app.world.rig, id = this.h.id, s = app.world.decor.get(id); this.h = null; app.world.decor.release(id); if (look) { rig.aim(s, rig.up); setTimeout(() => { if (rig.at && rig.at.s === s && !this.h && !app.ui.tagD) rig.aim(null); }, 1900); } else rig.aim(null); rig.snap(); app.root.classList.remove('holding'); app.ui.hold(null); app.wake(4); }
  bedYaw(id) { const d = this.app.game.thing(id); return d ? BED_ANG[d.bed] : undefined; }
}
