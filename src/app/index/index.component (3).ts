import { Component, OnInit } from '@angular/core';
import * as THREE from 'three';

class Sun {
  r: number;
  m: number;
  s: THREE.Mesh;
  p: THREE.Vector3;
  F: THREE.Vector3;

  constructor(radius: number, mass: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, color: THREE.Color) {
    this.r = radius;
    this.m = mass;
    const geometry = new THREE.SphereGeometry(this.r);
    const material = new THREE.MeshStandardMaterial({ color: color });
    this.s = new THREE.Mesh(geometry, material);
    this.s.position.set(x, y, z);
    this.p = new THREE.Vector3(vx, vy, vz);
    this.F = new THREE.Vector3();
  }
}

@Component({
  selector: 'index-component',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css']
})
export class IndexComponent implements OnInit {

  suns: Sun[] = [];

  constructor() { }

  ngOnInit(): void {
    const G = 6.67e-11;
    const Ms = 1.989e30;
    const AU = 1.49e11;
    const Rs = 6.957e8;

    const random = () => Math.random();
    const norm = (vector: THREE.Vector3) => vector.normalize();
    const mag = (vector: THREE.Vector3) => vector.length();

    const n = Math.floor(random() * 10) + 5;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 2 * Rs;
    const sun = new Sun(Rs, Ms, 0, 0, 0, 0, 0, 0, new THREE.Color(1, 1, 1));
    this.suns.push(sun);
    scene.add(sun.s);

    for (let i = 0; i < n; i++) {
      const mass = Math.floor(random() * Ms * 10);
      const x = Math.floor(random() * 2 * AU) - AU;
      const y = Math.floor(random() * 2 * AU) - AU;
      const z = Math.floor(random() * 2 * AU) - AU;
      const vx = Math.floor(random() * 2 * (Ms * 1e5)) - (Ms * 1e5);
      const vy = Math.floor(random() * 2 * (Ms * 1e5)) - (Ms * 1e5);
      const vz = Math.floor(random() * 2 * (Ms * 1e5)) - (Ms * 1e5);
      const c = new THREE.Color(random(), random(), random());
      const sun = new Sun(Rs * mass / Ms, mass, x, y, z, vx, vy, vz, c);
      this.suns.push(sun);
      scene.add(sun.s);
    }

    let t = 0;
    const dt = 100;

    const ambientLight = new THREE.AmbientLight(0xffffff, 1); 
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5); 
    directionalLight.position.set(1, 1, 1); 
    scene.add(directionalLight);

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const animate: () => void = () => {
      requestAnimationFrame(animate);

      for (let i: number = 0; i < this.suns.length; i++) {
        let F: THREE.Vector3 = new THREE.Vector3();
        for (let j: number = 0; j < this.suns.length; j++) {
          if (i !== j) {
            const r: THREE.Vector3 = this.suns[j].s.position.clone().sub(this.suns[i].s.position);
            F.addScaledVector(norm(r), G * this.suns[i].m * this.suns[j].m / Math.pow(mag(r), 2));
          }
        }
        this.suns[i].p.add(F.clone().multiplyScalar(dt));
      }
      for (let i: number = 0; i < this.suns.length; i++) {
        this.suns[i].s.position.add(this.suns[i].p.clone().multiplyScalar(dt / this.suns[i].m));
      }
      t += dt;

      renderer.render(scene, camera);
    }
    animate();
  }
}
