import { CityWorld } from "./city.js";
import { Vehicle } from "./vehicle.js";

const T = window.THREE;
const $ = id => document.getElementById(id);
const canvas = $("game");
const scene = new T.Scene();
scene.background = new T.Color(0x9aa9ae);
scene.fog = new T.Fog(0x9aa9ae, 360, 1750);
const camera = new T.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 2200);
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
const touch = matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.25 : 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !touch;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

scene.add(new T.HemisphereLight(0xc7e3ed, 0x3a4035, 2.2));
const sun = new T.DirectionalLight(0xffd2a0, 3.1);
sun.position.set(-320, 520, 220); sun.castShadow = !touch; sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -600; sun.shadow.camera.right = 600; sun.shadow.camera.top = 600; sun.shadow.camera.bottom = -600; scene.add(sun);

const city = new CityWorld(T, scene).build();
const playerCar = new Vehicle(T, scene, { x: 0, z: 15, yaw: 0, color: 0xc84f36, maxSpeed: 74 });
const parked = [
  new Vehicle(T, scene, { x: 12, z: 20, yaw: Math.PI / 2, color: 0x2e8d9b, maxSpeed: 62 }),
  new Vehicle(T, scene, { x: -12, z: 20, yaw: -Math.PI / 2, color: 0xd3a44d, maxSpeed: 66 })
];
parked.forEach(v => { v.root.scale.setScalar(0.94); v.root.position.y = -0.03; });

const avatar = new T.Group();
const body = new T.Mesh(new T.CapsuleGeometry(0.38, 0.85, 4, 8), new T.MeshStandardMaterial({ color: 0x263c48, roughness: 0.8 }));
body.position.y = 1.05; avatar.add(body);
const head = new T.Mesh(new T.SphereGeometry(0.25, 12, 10), new T.MeshStandardMaterial({ color: 0xc18d68 }));
head.position.y = 1.78; avatar.add(head);
avatar.position.set(0, 0, 21); scene.add(avatar);

const keys = new Set();
const controls = { forward: false, backward: false, left: false, right: false, boost: false, handbrake: false };
const touchControls = { forward: false, backward: false, left: false, right: false, boost: false, handbrake: false };
let driving = true, cameraMode = 0, cameraYaw = 0, cameraPitch = 0.18, mouseDown = false, lastTime = performance.now();
let cash = 1250, missionProgress = 0, missionTarget = new T.Vector3(0, 0, -390), missionDone = false, policeHeat = 0;
const checkpoints = [
  new T.Vector3(0,0,-390), new T.Vector3(360,0,-360), new T.Vector3(360,0,360),
  new T.Vector3(-360,0,360), new T.Vector3(-360,0,-360)
];
const marker = new T.Mesh(new T.TorusGeometry(8, 0.8, 10, 48), new T.MeshBasicMaterial({ color: 0xffc45e }));
marker.rotation.x = Math.PI / 2; marker.position.copy(missionTarget); marker.position.y = 1.2; scene.add(marker);

function setText(id, value) { const el = $(id); if (el) el.textContent = value; }
function updateHUD() {
  const speed = Math.round(Math.abs(playerCar.speed) * 3.6);
  setText("speedValue", String(speed).padStart(3, "0"));
  setText("gearValue", playerCar.speed < -0.5 ? "R" : speed < 2 ? "N" : speed < 28 ? "1" : speed < 58 ? "2" : "3");
  setText("cashValue", "$" + cash.toLocaleString("en-US"));
  setText("missionValue", missionDone ? "CITY CIRCUIT COMPLETE" : "CHECKPOINT " + (missionProgress + 1) + " / " + checkpoints.length);
  setText("heatValue", "★".repeat(Math.min(5, Math.ceil(policeHeat))) + "☆".repeat(5 - Math.min(5, Math.ceil(policeHeat))));
  $("enterHint").classList.toggle("hidden", !driving);
  $("exitHint").classList.toggle("hidden", driving);
}
function resetControls() { for (const k of ["forward","backward","left","right","boost","handbrake"]) controls[k] = false; }
function enterCar() { driving = true; avatar.visible = false; $("modeLabel").textContent = "DRIVER"; setText("toast","VEHICLE ENTERED"); updateHUD(); }
function exitCar() {
  if (Math.abs(playerCar.speed) > 3) return;
  driving = false; avatar.visible = true;
  const side = new T.Vector3(3, 0, 0).applyAxisAngle(new T.Vector3(0,1,0), playerCar.yaw);
  avatar.position.copy(playerCar.position).add(side);
  $("modeLabel").textContent = "ON FOOT";
  setText("toast","ON FOOT · WALK TO YOUR VEHICLE");
  updateHUD();
}
function toggleVehicle() {
  if (driving) exitCar();
  else if (avatar.position.distanceTo(playerCar.position) < 9) enterCar();
  else setText("toast","GET CLOSER TO YOUR VEHICLE");
}
function bindHold(id, key) {
  const el = $(id); if (!el) return;
  const on = e => { e.preventDefault(); touchControls[key] = true; el.classList.add("pressed"); };
  const off = e => { e.preventDefault(); touchControls[key] = false; el.classList.remove("pressed"); };
  el.addEventListener("pointerdown", on); ["pointerup","pointercancel","pointerleave"].forEach(n => el.addEventListener(n, off));
}
function bind() {
  window.addEventListener("keydown", e => {
    keys.add(e.code);
    if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
    if (e.code === "KeyE" && !e.repeat) toggleVehicle();
    if (e.code === "KeyC" && !e.repeat) cameraMode = (cameraMode + 1) % 2;
  });
  window.addEventListener("keyup", e => keys.delete(e.code));
  window.addEventListener("blur", () => { keys.clear(); resetControls(); for (const k of Object.keys(touchControls)) touchControls[k] = false; });
  canvas.addEventListener("pointerdown", e => { if (e.button === 2) mouseDown = true; });
  window.addEventListener("pointerup", () => mouseDown = false);
  window.addEventListener("pointermove", e => { if (mouseDown) { cameraYaw -= e.movementX * 0.004; cameraPitch = Math.max(-0.05, Math.min(0.72, cameraPitch + e.movementY * 0.003)); } });
  canvas.addEventListener("contextmenu", e => e.preventDefault());
  bindHold("accelerateBtn","forward"); bindHold("reverseBtn","backward");
  bindHold("leftBtn","left"); bindHold("rightBtn","right");
  bindHold("boostBtn","boost"); bindHold("brakeBtn","handbrake");
  $("enterExitBtn").addEventListener("click", toggleVehicle);
  $("cameraBtn").addEventListener("click", () => cameraMode = (cameraMode + 1) % 2);
  $("startBtn").addEventListener("click", () => { $("startScreen").classList.add("hidden"); $("gameUI").classList.remove("hidden"); setText("toast","WELCOME TO THE LAST CITY"); });
  $("resetBtn").addEventListener("click", () => { playerCar.position.set(0,0,15); playerCar.yaw = 0; playerCar.speed = 0; driving = true; avatar.visible = false; missionProgress = 0; missionDone = false; cash = 1250; policeHeat = 0; missionTarget.copy(checkpoints[0]); marker.position.set(missionTarget.x,1.2,missionTarget.z); });
  if (touch) $("mobileControls").classList.remove("hidden");
}
function update(dt) {
  controls.forward = touchControls.forward || keys.has("KeyW") || keys.has("ArrowUp");
  controls.backward = touchControls.backward || keys.has("KeyS") || keys.has("ArrowDown");
  controls.left = touchControls.left || keys.has("KeyA") || keys.has("ArrowLeft");
  controls.right = touchControls.right || keys.has("KeyD") || keys.has("ArrowRight");
  controls.boost = touchControls.boost || keys.has("ShiftLeft") || keys.has("ShiftRight");
  controls.handbrake = touchControls.handbrake || keys.has("Space");
  if (driving) {
    playerCar.update(dt, controls, city);
    const target = playerCar.position.clone();
    if (!missionDone && target.distanceTo(missionTarget) < 13) {
      missionProgress++;
      cash += 500;
      if (missionProgress >= checkpoints.length) { missionDone = true; cash += 2500; setText("toast","CITY CIRCUIT COMPLETE · BONUS $2,500"); }
      else { missionTarget.copy(checkpoints[missionProgress]); setText("toast","CHECKPOINT CLEARED · +$500"); }
      marker.position.set(missionTarget.x, 1.2, missionTarget.z);
    }
    if (Math.abs(playerCar.speed) > 45) policeHeat = Math.min(5, policeHeat + dt * 0.012);
    else policeHeat = Math.max(0, policeHeat - dt * 0.004);
  } else {
    const move = new T.Vector3((keys.has("KeyD")?1:0)-(keys.has("KeyA")?1:0),0,(keys.has("KeyS")?1:0)-(keys.has("KeyW")?1:0));
    if (move.lengthSq()) { move.normalize().multiplyScalar(9 * dt); move.applyAxisAngle(new T.Vector3(0,1,0), cameraYaw); const nx=avatar.position.x+move.x,nz=avatar.position.z+move.z; if(!city.blocked(nx,nz,0.5)){avatar.position.x=nx;avatar.position.z=nz;} }
    if (touchControls.forward || touchControls.backward || touchControls.left || touchControls.right) {
      const move = new T.Vector3((touchControls.right?1:0)-(touchControls.left?1:0),0,(touchControls.backward?1:0)-(touchControls.forward?1:0));
      if (move.lengthSq()) { move.normalize().multiplyScalar(9 * dt).applyAxisAngle(new T.Vector3(0,1,0), cameraYaw); const nx=avatar.position.x+move.x,nz=avatar.position.z+move.z; if(!city.blocked(nx,nz,0.5)){avatar.position.x=nx;avatar.position.z=nz;} }
    }
  }
  const focus = driving ? playerCar.position : avatar.position;
  const yaw = driving ? playerCar.yaw + cameraYaw : cameraYaw;
  const distance = cameraMode === 0 ? 10 : 16;
  const desired = new T.Vector3(focus.x - Math.sin(yaw)*distance, focus.y + 4 + cameraPitch*8, focus.z - Math.cos(yaw)*distance);
  camera.position.lerp(desired, 1 - Math.pow(0.0008, dt));
  camera.lookAt(focus.x, focus.y + 1.1, focus.z + 1.5);
  marker.rotation.z += dt * 0.7;
  updateHUD();
  resetControls();
}
function frame(now) {
  const dt = Math.min(0.04, (now - lastTime) / 1000); lastTime = now;
  update(dt); renderer.render(scene, camera); requestAnimationFrame(frame);
}
function resize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }
window.addEventListener("resize", resize);
bind();
camera.position.set(0, 7, 28); camera.lookAt(0,0,0);
$("loadingScreen").classList.add("done");
requestAnimationFrame(frame);
