export class Vehicle {
  constructor(T, scene, options = {}) {
    this.T = T;
    this.scene = scene;
    this.position = new T.Vector3(options.x ?? 0, 0, options.z ?? 0);
    this.yaw = options.yaw ?? 0;
    this.speed = 0;
    this.steer = 0;
    this.maxSpeed = options.maxSpeed ?? 68;
    this.acceleration = options.acceleration ?? 27;
    this.brakePower = 48;
    this.handbrake = false;
    this.root = new T.Group();
    this.root.position.copy(this.position);
    this.root.rotation.y = this.yaw;
    this.bodyMat = new T.MeshStandardMaterial({ color: options.color ?? 0xc34f38, metalness: 0.72, roughness: 0.25 });
    this.darkMat = new T.MeshStandardMaterial({ color: 0x10191d, metalness: 0.4, roughness: 0.24 });
    this.wheelMat = new T.MeshStandardMaterial({ color: 0x080b0d, roughness: 0.9 });
    this.wheels = [];
    this.build();
    scene.add(this.root);
  }

  build() {
    const T = this.T;
    const body = new T.Mesh(new T.BoxGeometry(2.05, 0.62, 4.35), this.bodyMat);
    body.position.y = 0.72; body.castShadow = true; body.receiveShadow = true; this.root.add(body);
    const cabin = new T.Mesh(new T.BoxGeometry(1.68, 0.72, 2.05), this.darkMat);
    cabin.position.set(0, 1.32, -0.28); cabin.castShadow = true; this.root.add(cabin);
    const glassMat = new T.MeshStandardMaterial({ color: 0x78a8b5, metalness: 0.55, roughness: 0.12, transparent: true, opacity: 0.72 });
    const windshield = new T.Mesh(new T.BoxGeometry(1.52, 0.5, 0.08), glassMat);
    windshield.position.set(0, 1.38, 0.78); windshield.rotation.x = -0.28; this.root.add(windshield);
    const hood = new T.Mesh(new T.BoxGeometry(1.8, 0.12, 1.35), this.bodyMat);
    hood.position.set(0, 1.02, 1.28); this.root.add(hood);
    const spoiler = new T.Mesh(new T.BoxGeometry(1.8, 0.12, 0.28), this.darkMat);
    spoiler.position.set(0, 1.22, -2.02); this.root.add(spoiler);
    const lampMat = new T.MeshBasicMaterial({ color: 0xffe8b5 });
    for (const x of [-0.68, 0.68]) {
      const lamp = new T.Mesh(new T.BoxGeometry(0.42, 0.18, 0.06), lampMat);
      lamp.position.set(x, 0.78, 2.19); this.root.add(lamp);
      const tail = new T.Mesh(new T.BoxGeometry(0.38, 0.16, 0.06), new T.MeshBasicMaterial({ color: 0xff342b }));
      tail.position.set(x, 0.78, -2.19); this.root.add(tail);
    }
    for (const x of [-1, 1]) for (const z of [-1.35, 1.35]) {
      const pivot = new T.Group(); pivot.position.set(x * 0.98, 0.48, z);
      const wheel = new T.Mesh(new T.CylinderGeometry(0.43, 0.43, 0.28, 16), this.wheelMat);
      wheel.rotation.z = Math.PI / 2; wheel.castShadow = true; pivot.add(wheel);
      this.root.add(pivot); this.wheels.push({ pivot, wheel, front: z > 0 });
    }
    // Racing details: side skirts, front splitter, brake lamps and underbody glow.
    const trim = new T.MeshStandardMaterial({ color: 0x11191d, metalness: .7, roughness: .32 });
    const skirt = new T.Mesh(new T.BoxGeometry(2.02,.12,2.7),trim);skirt.position.set(0,.43,-.05);this.root.add(skirt);
    const splitter = new T.Mesh(new T.BoxGeometry(1.92,.1,.42),trim);splitter.position.set(0,.48,2.18);this.root.add(splitter);
    this.brakeLamps=[];
    for(const x of [-.68,.68]){const brake=new T.Mesh(new T.BoxGeometry(.42,.18,.08),new T.MeshBasicMaterial({color:0x8c1010}));brake.position.set(x,.78,-2.2);this.root.add(brake);this.brakeLamps.push(brake);}
    const glow=new T.PointLight(options.color??0xc34f38,1.8,7);glow.position.set(0,.25,0);this.root.add(glow);
    this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  }

  update(dt, controls, city) {
    const throttle = controls.forward ? 1 : 0;
    const reverse = controls.backward ? 1 : 0;
    const steerInput = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
    this.handbrake = !!controls.handbrake;
    const boost = controls.boost ? 1.35 : 1;
    if (throttle) this.speed += this.acceleration * boost * dt;
    else if (reverse) this.speed -= this.brakePower * dt;
    else this.speed *= Math.pow(this.handbrake ? 0.91 : 0.985, dt * 60);
    this.speed = Math.max(-18, Math.min(this.maxSpeed * boost, this.speed));
    const speedFactor = Math.min(1, Math.abs(this.speed) / 7);
    this.steer += (steerInput - this.steer) * Math.min(1, dt * 7);
    const direction = this.speed >= 0 ? 1 : -1;
    this.yaw -= this.steer * speedFactor * direction * (this.handbrake ? 1.75 : 1.18) * dt;
    const forward = new this.T.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const next = this.position.clone().addScaledVector(forward, this.speed * dt);
    if (Math.abs(next.x) > 1040 || Math.abs(next.z) > 1040 || city.blocked(next.x, next.z, 2.4)) {
      this.speed *= -0.16;
    } else {
      this.position.copy(next);
    }
    this.root.position.copy(this.position);
    this.root.rotation.y = this.yaw;
    for (const w of this.wheels) {
      if (w.front) w.pivot.rotation.y = -this.steer * 0.42;
      w.wheel.rotation.x += this.speed * dt / 0.43;
    }
  }
}
