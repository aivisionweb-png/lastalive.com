export class CityWorld {
  constructor(T, scene, lowPower = false) {
    this.T = T;
    this.lowPower = lowPower;
    this.scene = scene;
    this.root = new T.Group();
    this.colliders = [];
    this.roadLines = [];
  }

  mat(color, roughness = 0.82, metalness = 0.05, emissive = 0x000000) {
    return new this.T.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: 0.22 });
  }

  addBox(x, y, z, w, h, d, material, collide = false) {
    const mesh = new this.T.Mesh(new this.T.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = h > 3;
    mesh.receiveShadow = true;
    this.root.add(mesh);
    if (collide) this.colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    return mesh;
  }

  build() {
    const T = this.T;
    const ground = new T.Mesh(new T.PlaneGeometry(2400, 2400), this.mat(0x26342f));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.12;
    ground.receiveShadow = true;
    this.root.add(ground);

    const road = this.mat(0x20272c, 0.96);
    const line = new T.MeshBasicMaterial({ color: 0xd5b66a });
    const sidewalk = this.mat(0x59615d);
    const park = this.mat(0x294a3c);
    const glass = new T.MeshStandardMaterial({ color: 0x78939a, roughness: 0.22, metalness: 0.55, emissive: 0x142b32, emissiveIntensity: 0.25 });
    const colors = [0x59656a,0x77756c,0x4b5a5d,0x8b8070,0x3c4c51,0x6b7771,0x514d49];

    // Broad city grid with four-lane avenues.
    this.addBox(0, -0.02, 0, 2200, 0.08, 2200, this.mat(0x26342f));
    for (let p = -900; p <= 900; p += 180) {
      this.addBox(p, 0.01, 0, 34, 0.12, 1900, road);
      this.addBox(0, 0.01, p, 1900, 0.12, 34, road);
      for (let q = -880; q <= 880; q += (this.lowPower ? 144 : 48)) {
        this.addBox(p, 0.085, q, 0.22, 0.025, 17, line);
        this.addBox(q, 0.085, p, 17, 0.025, 0.22, line);
      }
      this.addBox(p - 21, 0.02, 0, 5, 0.18, 1900, sidewalk);
      this.addBox(p + 21, 0.02, 0, 5, 0.18, 1900, sidewalk);
      this.addBox(0, 0.02, p - 21, 1900, 0.18, 5, sidewalk);
      this.addBox(0, 0.02, p + 21, 1900, 0.18, 5, sidewalk);
    }

    // City blocks, parks, plazas and varied skyline.
    for (let gx = -5; gx <= 5; gx++) for (let gz = -5; gz <= 5; gz++) {
      if (Math.abs(gx) <= 1 && Math.abs(gz) <= 1) continue;
      const cx = gx * 180 + 90, cz = gz * 180 + 90;
      if ((gx === -3 && gz === 2) || (gx === 3 && gz === -2) || (gx === 0 && gz === 4)) {
        this.addBox(cx, 0.02, cz, 125, 0.12, 125, park);
        for (let i = 0; i < 18; i++) {
          const x = cx + (Math.random() - 0.5) * 105, z = cz + (Math.random() - 0.5) * 105;
          const trunk = new T.Mesh(new T.CylinderGeometry(0.7, 1, 7, 7), this.mat(0x594332));
          trunk.position.set(x, 3.5, z); this.root.add(trunk);
          const crown = new T.Mesh(new T.SphereGeometry(4 + Math.random() * 2, 8, 7), this.mat(0x28553e));
          crown.position.set(x, 9, z); crown.castShadow = true; this.root.add(crown);
        }
        continue;
      }
      const count = this.lowPower ? 1 : 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const w = 24 + Math.random() * 36, d = 25 + Math.random() * 38;
        const x = cx + (Math.random() - 0.5) * 105, z = cz + (Math.random() - 0.5) * 105;
        const h = 16 + Math.random() * 88;
        const color = colors[Math.floor(Math.random() * colors.length)];
        this.addBox(x, 0, z, w, h, d, this.mat(color, 0.72, 0.18), true);
        this.addBox(x, h, z, w * 0.92, 1.1, d * 0.92, this.mat(0x252f33, 0.4, 0.5));
        if (!this.lowPower) {
          const facade = new T.Mesh(new T.BoxGeometry(w * 0.78, h * 0.7, 0.18), glass);
          facade.position.set(x, h * 0.52, z - d / 2 - 0.12); this.root.add(facade);
          const roof = new T.Mesh(new T.BoxGeometry(w * 0.3, 2.4, d * 0.25), this.mat(0x303b3c, 0.55, 0.5));
          roof.position.set(x + w * 0.18, h + 1.2, z); this.root.add(roof);
        }
      }
    }

    // Landmark tower visible from the central boulevard.
    const tower = this.addBox(70, 0, -75, 34, 190, 34, this.mat(0x263c43, 0.3, 0.65), true);
    const crown = new T.Mesh(new T.CylinderGeometry(2, 15, 22, 8), this.mat(0x9e8a62, 0.3, 0.8));
    crown.position.set(70, 201, -75); this.root.add(crown);
    const beacon = new T.PointLight(0xffb45e, 65, 180); beacon.position.set(70, 205, -75); this.root.add(beacon);

    // Street lamps along main avenues.
    for (let p = -840; p <= 840; p += (this.lowPower ? 240 : 120)) for (const side of [-1, 1]) {
      const x = p, z = side * 29;
      const pole = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 8, 6), this.mat(0x303b3d, 0.45, 0.7));
      pole.position.set(x, 4, z); this.root.add(pole);
      const arm = new T.Mesh(new T.BoxGeometry(3.5, 0.22, 0.22), this.mat(0x303b3d));
      arm.position.set(x + 1.5, 7.7, z); this.root.add(arm);
      if (!this.lowPower) { const lamp = new T.PointLight(0xffd39a, 8, 38); lamp.position.set(x + 2.8, 7.3, z); this.root.add(lamp); }
    }

    // New highway ring, airport runway and industrial container district.
    const highway = this.mat(0x171f24, 0.96), highwayLine = new T.MeshBasicMaterial({ color: 0xe0c27b });
    this.addBox(0, 0.015, 735, 1850, 0.13, 48, highway);
    this.addBox(0, 0.015, -735, 1850, 0.13, 48, highway);
    this.addBox(735, 0.015, 0, 48, 0.13, 1850, highway);
    this.addBox(-735, 0.015, 0, 48, 0.13, 1850, highway);
    for(let p=-880;p<=880;p+=(this.lowPower?114:38)){this.addBox(p,.09,735,.22,.025,17,highwayLine);this.addBox(p,.09,-735,.22,.025,17,highwayLine);this.addBox(735,.09,p,17,.025,.22,highwayLine);this.addBox(-735,.09,p,17,.025,.22,highwayLine);}
    const containerColors=[0x9b5947,0x476d78,0xb18b4f,0x536d58];
    for(let i=0;i<14;i++){const x=-790+(i%4)*34,z=-790+Math.floor(i/4)*30,c=containerColors[i%containerColors.length];this.addBox(x,0,z,28,8,11,this.mat(c,.72,.32),true);}
    this.addBox(-700,0,-700,110,13,42,this.mat(0x35474a,.55,.25),true);
    // Airport runway and terminal.
    this.addBox(890,0,875,260,.08,34,this.mat(0x252b30,.95));
    for(let z=860;z<900;z+=12)this.addBox(890,.05,z,3,.025,7,highwayLine);
    this.addBox(890,0,930,170,17,28,this.mat(0x66777a,.4,.4),true);
    this.addBox(890,17,930,174,1,31,this.mat(0x26373c,.3,.7));
    // District signboards.
    for(const [x,z,c] of [[0,-90,0x48c6c2],[540,180,0xd9a65b],[-540,-180,0x75a7cf]]){
      const panel=new T.Mesh(new T.BoxGeometry(15,4,.5),new T.MeshStandardMaterial({color:0x15252a,emissive:c,emissiveIntensity:.8,metalness:.4}));
      panel.position.set(x,10,z);this.root.add(panel);
    }

    this.scene.add(this.root);
    return this;
  }

  blocked(x, z, radius = 2.2) {
    return this.colliders.some(c => x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ);
  }
}
