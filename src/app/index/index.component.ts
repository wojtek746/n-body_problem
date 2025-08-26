import { Component, OnInit, AfterViewInit, ElementRef } from '@angular/core';
import * as THREE from 'three';
import { Decimal } from 'decimal.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

export class C {
  static readonly G = new Decimal('6.67430151515e-11');
  static readonly Ms = new Decimal('1.9891e30');
  static readonly AU = new Decimal('149597870700');
  static readonly Rs = new Decimal('6.9634e8');
}

class Sun {
  r: Decimal;
  m: Decimal;
  s: THREE.Mesh;
  posX: Decimal;
  posY: Decimal;
  posZ: Decimal;
  pX: Decimal;
  pY: Decimal;
  pZ: Decimal;
  trail: THREE.Line;
  trailPositions: THREE.Vector3[] = [];

  constructor(radius: Decimal, mass: Decimal, x: Decimal, y: Decimal, z: Decimal, vx: Decimal, vy: Decimal, vz: Decimal, color: THREE.Color) {
    this.r = radius;
    this.m = mass;
    const geometry = new THREE.SphereGeometry(this.r.div(C.Rs).toNumber());
    const material = new THREE.MeshStandardMaterial({ color: color });
    this.s = new THREE.Mesh(geometry, material);
    this.s.position.set(x.div(C.Rs).toNumber(), y.div(C.Rs).toNumber(), z.div(C.Rs).toNumber());
    this.posX = x;
    this.posY = y;
    this.posZ = z;
    this.pX = vx;
    this.pY = vy;
    this.pZ = vz;

    const trailMaterial = new THREE.LineBasicMaterial({ color: color });
    const trailGeometry = new THREE.BufferGeometry().setFromPoints(this.trailPositions);
    this.trail = new THREE.Line(trailGeometry, trailMaterial);
  }
}

@Component({
  selector: 'index-component',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css']
})
export class IndexComponent implements OnInit {

  suns: Sun[] = [];
  scene: THREE.Scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.001, 1e30);
  renderer: THREE.WebGLRenderer = new THREE.WebGLRenderer();
  controls: OrbitControls = new OrbitControls(this.camera, this.renderer.domElement);

  constructor(private elementRef: ElementRef) { }

  Scenario1(): void {
    const random = () => Math.random();

    const n = Math.floor(random() * 10) + 5;

    this.camera.position.z = 450;

    for (let i = 0; i < n; i++) {
      const mass = C.Ms.times(random()).times(10).floor();
      const x = C.AU.times(random()).times(2).minus(C.AU).floor();
      const y = C.AU.times(random()).times(2).minus(C.AU).floor();
      const z = C.AU.times(random()).times(2).minus(C.AU).floor();
      const vx = C.Ms.times(2e5).times(random()).minus(C.Ms.times(1e5)).floor();
      const vy = C.Ms.times(2e5).times(random()).minus(C.Ms.times(1e5)).floor();
      const vz = C.Ms.times(2e5).times(random()).minus(C.Ms.times(1e5)).floor();
      const c = new THREE.Color(random(), random(), random());
      const sun = new Sun(mass.times(C.Rs).div(C.Ms), mass, x, y, z, vx, vy, vz, c);
      this.suns.push(sun);
      this.scene.add(sun.s);
      this.scene.add(sun.trail);
    }
  }

  Scenario2(): void {
    this.camera.position.z = 300;

    const sun = new Sun(C.Rs, C.Ms, new Decimal(0), new Decimal(0), new Decimal(0), new Decimal(0), new Decimal(0), new Decimal('-220000').times(C.Ms), new THREE.Color(1, 1, 0));
    this.suns.push(sun);
    this.scene.add(sun.s);
    this.scene.add(sun.trail);


    const radiusEarth = new Decimal('6.378e6');
    const massEarth = new Decimal('5.972e24'); 
    const earth = new Sun(radiusEarth.times('5'), massEarth, C.AU, new Decimal(0), new Decimal(0), new Decimal(0), new Decimal('29782').times(massEarth), new Decimal('-220000').times(massEarth), new THREE.Color(0, 1, 0));

    this.suns.push(earth);
    this.scene.add(earth.s);
    this.scene.add(earth.trail);

    const radiusMoon = new Decimal('1.7374e6'); 
    const massMoon = new Decimal('7.342e22');
    const moon = new Sun(radiusMoon.times('5'), massMoon, C.AU.plus('3.844e8'), new Decimal(0), new Decimal(0), new Decimal(0), new Decimal('29782').plus(1022).times(massMoon), new Decimal('-220000').times(massMoon), new THREE.Color(0.5, 0.5, 0.5));

    this.suns.push(moon);
    this.scene.add(moon.s);
    this.scene.add(moon.trail);
  }

  Scenario3(): void {
    this.camera.position.z = 100;

    const sun1 = new Sun(C.Rs.times(2), C.Ms.times(2), C.Rs.times(10), new Decimal(0), new Decimal(0), new Decimal('-220000').times(C.Ms), C.Ms.times('3e4'), new Decimal('3e4'), new THREE.Color(1, 1, 0));
    this.suns.push(sun1);
    this.scene.add(sun1.s);
    this.scene.add(sun1.trail);

    const sun2 = new Sun(C.Rs, C.Ms, C.Rs.times(-10), new Decimal(0), new Decimal(0), new Decimal(0), new Decimal(0), new Decimal(0), new THREE.Color(1, 1, 1));
    this.suns.push(sun2);
    this.scene.add(sun2.s);
    this.scene.add(sun2.trail);
  }

  private frames = 0;
  private lastFrameTime = performance.now();
  private paused = false; 

  ngOnInit(): void {
    //this.Scenario1();
    this.Scenario2();
    //this.Scenario3();

    this.setupEventListeners();

    const ambientLight = new THREE.AmbientLight(0xffffff, 10);
    this.scene.add(ambientLight);

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.renderer.domElement);
    this.animate(); 
  }

  animate(): void {
    const dt = new Decimal(3e2);
    const animateFrame = () => {
      if (!this.paused) {
        requestAnimationFrame(animateFrame);
      }

      for (let k: number = 0; k < 10; k++) {
        for (let i: number = 0; i < this.suns.length; i++) {
          let FX: Decimal = new Decimal(0);
          let FY: Decimal = new Decimal(0);
          let FZ: Decimal = new Decimal(0);
          for (let j: number = 0; j < this.suns.length; j++) {
            if (i !== j) {
              const rX = this.suns[j].posX.minus(this.suns[i].posX);
              const rY = this.suns[j].posY.minus(this.suns[i].posY);
              const rZ = this.suns[j].posZ.minus(this.suns[i].posZ);
              const rSquared = rX.pow(2).plus(rY.pow(2)).plus(rZ.pow(2)); // r^2
              const distance = rSquared.sqrt();

              if (distance.lessThanOrEqualTo(this.suns[i].r.plus(this.suns[j].r))) {
                this.handleCollision(this.suns[i], this.suns[j]);
              } else {
                const F = C.G.times(this.suns[i].m).times(this.suns[j].m).div(rSquared); // G * m1 * m2 / r^2
                FX = FX.add(F.times(rX.div(distance))); // force * r_x / r
                FY = FY.add(F.times(rY.div(distance)));
                FZ = FZ.add(F.times(rZ.div(distance)));
              }
            }
          }
          //console.log(`Fx; FY; FZ: ${FX}; ${FY}; ${FZ}; `); //-3.5686822388834582301e+22; -1.0650484847293412859e-7; 0; 
          this.suns[i].pX = this.suns[i].pX.add(FX.times(dt));
          this.suns[i].pY = this.suns[i].pY.add(FY.times(dt));
          this.suns[i].pZ = this.suns[i].pZ.add(FZ.times(dt));
        }
        for (let i: number = 0; i < this.suns.length; i++) {
          this.suns[i].posX = this.suns[i].posX.add(this.suns[i].pX.times(dt).div(this.suns[i].m)); // position = position + velocity * deltaTime / mass
          this.suns[i].posY = this.suns[i].posY.add(this.suns[i].pY.times(dt).div(this.suns[i].m));
          this.suns[i].posZ = this.suns[i].posZ.add(this.suns[i].pZ.times(dt).div(this.suns[i].m));
          this.suns[i].s.position.set(this.suns[i].posX.div(C.Rs).toNumber(), this.suns[i].posY.div(C.Rs).toNumber(), this.suns[i].posZ.div(C.Rs).toNumber());
        }
      }

      for (let i: number = 0; i < this.suns.length; i++) {
        this.suns[i].trailPositions.push(this.suns[i].s.position.clone());
        if (this.suns[i].trailPositions.length > 1e3) {
          this.suns[i].trailPositions.shift();
        }
        this.suns[i].trail.geometry.setFromPoints(this.suns[i].trailPositions);
      }

      this.renderer.render(this.scene, this.camera);

      const currentTime = performance.now();
      const elapsedTime = currentTime - this.lastFrameTime;
      const fps = Math.round((this.frames * 1000) / elapsedTime);
      console.log(`FPS: ${fps}`);
      this.frames = 1;
      this.lastFrameTime = currentTime;
    }
    animateFrame(); 
  }

  handleCollision(sun1: Sun, sun2: Sun): void {
    /*const v1X = (sun1.m.minus(sun2.m).times(sun1.pX).plus(new Decimal(2).times(sun2.m).times(sun2.pX))).div(sun1.m.plus(sun2.m)); 
    const v1Y = (sun1.m.minus(sun2.m).times(sun1.pY).plus(new Decimal(2).times(sun2.m).times(sun2.pY))).div(sun1.m.plus(sun2.m)); 
    const v1Z = (sun1.m.minus(sun2.m).times(sun1.pZ).plus(new Decimal(2).times(sun2.m).times(sun2.pZ))).div(sun1.m.plus(sun2.m)); 

    const v2X = (sun2.m.minus(sun1.m).times(sun2.pX).plus(new Decimal(2).times(sun1.m).times(sun1.pX))).div(sun1.m.plus(sun2.m)); 
    const v2Y = (sun2.m.minus(sun1.m).times(sun2.pY).plus(new Decimal(2).times(sun1.m).times(sun1.pY))).div(sun1.m.plus(sun2.m)); 
    const v2Z = (sun2.m.minus(sun1.m).times(sun2.pZ).plus(new Decimal(2).times(sun1.m).times(sun1.pZ))).div(sun1.m.plus(sun2.m)); 
    
    sun1.pX = v1X; 
    sun1.pY = v1Y; 
    sun1.pZ = v1Z; 
    sun2.pX = v2X; 
    sun2.pY = v2Y; 
    sun2.pZ = v2Z; */

    const vX = (sun1.pX.plus(sun2.pX)).div(sun1.m.plus(sun2.m)); 
    const vY = (sun1.pY.plus(sun2.pY)).div(sun1.m.plus(sun2.m)); 
    const vZ = (sun1.pZ.plus(sun2.pZ)).div(sun1.m.plus(sun2.m)); 

    sun1.pX = vX.times(sun1.m); 
    sun1.pY = vY.times(sun1.m); 
    sun1.pZ = vZ.times(sun1.m); 
    sun2.pX = vX.times(sun2.m); 
    sun2.pY = vY.times(sun2.m); 
    sun2.pZ = vZ.times(sun2.m); 
  }

  setupEventListeners(): void {
    document.addEventListener('keydown', (event) => {
      if (event.code === 'Space') {
        this.paused = !this.paused;
        if (!this.paused) {
          this.animate();
        }
      }
    }); 
  }
}
