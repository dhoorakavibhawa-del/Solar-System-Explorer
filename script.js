console.log("JavaScript is working!");

if (typeof THREE === "undefined") {
  document.getElementById("solar-system").innerHTML =
    "<h2 style='color:white;padding:30px'>Three.js failed to load. Check your internet connection.</h2>";
}
const container = document.getElementById("solar-system");

const planets = [
  {name:"Mercury", color:0xb5b5b5, size:0.38, distance:5, speed:1.6, emoji:"☿", info:"The smallest planet and the closest planet to the Sun.", fact:"🌑"},
  {name:"Venus", color:0xe5b76c, size:0.58, distance:7, speed:1.2, emoji:"♀", info:"A very hot planet with a thick atmosphere.", fact:"🟡"},
  {name:"Earth", color:0x278bff, size:0.65, distance:9, speed:1, emoji:"🌍", info:"Our home planet, the only known world with life.", fact:"🌍"},
  {name:"Mars", color:0xd85b35, size:0.48, distance:11, speed:0.8, emoji:"♂", info:"The red planet, home to the largest volcano in the solar system.", fact:"🔴"},
  {name:"Jupiter", color:0xd8a477, size:1.25, distance:15, speed:0.45, emoji:"♃", info:"The largest planet, famous for its Great Red Spot.", fact:"🟠"},
  {name:"Saturn", color:0xe4cb91, size:1.05, distance:19, speed:0.3, emoji:"♄", info:"A gas giant famous for its beautiful rings.", fact:"🪐"},
  {name:"Uranus", color:0x76d9dc, size:0.82, distance:23, speed:0.2, emoji:"♅", info:"An ice giant that rotates on its side.", fact:"🔵"},
  {name:"Neptune", color:0x3459d9, size:0.8, distance:27, speed:0.15, emoji:"♆", info:"A distant, cold planet with powerful winds.", fact:"🔵"}
];

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030716);

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  1000
);

camera.position.set(0, 30, 43);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.7));

const sunlight = new THREE.PointLight(0xffffff, 2.5, 150);
scene.add(sunlight);

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(2.5, 40, 40),
  new THREE.MeshBasicMaterial({color:0xffaa22})
);
scene.add(sun);

// Sun glow
const glow = new THREE.Mesh(
  new THREE.SphereGeometry(3.2, 32, 32),
  new THREE.MeshBasicMaterial({
    color:0xff8c22,
    transparent:true,
    opacity:0.12
  })
);
scene.add(glow);

// Star field
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for(let i=0; i<1500; i++){
  starPositions.push(
    (Math.random()-0.5)*180,
    (Math.random()-0.5)*100,
    (Math.random()-0.5)*180
  );
}

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions,3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({color:0xffffff,size:0.22})
);
scene.add(stars);

// Create planets and orbit paths
const planetObjects = [];

planets.forEach((planet,index)=>{
  const orbit = new THREE.Group();
  scene.add(orbit);

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(planet.size,32,32),
    new THREE.MeshStandardMaterial({
      color:planet.color,
      roughness:0.85
    })
  );

  mesh.position.x = planet.distance;
  orbit.add(mesh);

  // Saturn's rings
  if(planet.name === "Saturn"){
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.35,2.1,64),
      new THREE.MeshBasicMaterial({
        color:0xcbb78c,
        side:THREE.DoubleSide,
        transparent:true,
        opacity:0.8
      })
    );
    ring.rotation.x = -Math.PI/2.4;
    mesh.add(ring);
  }

  // Orbit circle
  const points = [];
  for(let i=0;i<=150;i++){
    const angle = (i/150)*Math.PI*2;
    points.push(new THREE.Vector3(
      Math.cos(angle)*planet.distance,
      0,
      Math.sin(angle)*planet.distance
    ));
  }

  const orbitLine = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({
      color:0x354b75,
      transparent:true,
      opacity:0.7
    })
  );

  scene.add(orbitLine);

  planetObjects.push({
    orbit,
    mesh,
    data:planet,
    angle:index*0.8
  });
});

// Planet selection buttons
const buttons = document.getElementById("planetButtons");

planets.forEach((planet,index)=>{
  const button = document.createElement("button");
  button.textContent = planet.emoji+" "+planet.name;

  button.addEventListener("click",()=>{
    selectPlanet(index);
  });

  buttons.appendChild(button);
});

function selectPlanet(index){
  const planet = planets[index];

  document.getElementById("planetName").textContent = planet.name;
  document.getElementById("planetInfo").textContent = planet.info;
  document.getElementById("planetFact").textContent = planet.fact;

  document.querySelectorAll(".planet-buttons button")
    .forEach((button,i)=>{
      button.classList.toggle("active",i===index);
    });
}

selectPlanet(2);

// Animation controls
let playing = true;
let speedMultiplier = 1;

document.getElementById("playBtn").addEventListener("click",function(){
  playing = !playing;
  this.textContent = playing ? "⏸ Pause" : "▶ Play";
});

document.getElementById("speed").addEventListener("input",function(){
  speedMultiplier = Number(this.value);
});

document.getElementById("resetBtn").addEventListener("click",()=>{
  camera.position.set(0,30,43);
  camera.lookAt(0,0,0);
  speedMultiplier = 1;
  document.getElementById("speed").value = 1;
  planetObjects.forEach((p,i)=>{
    p.angle = i*0.8;
  });
});

// Mouse drag camera rotation
let dragging = false;
let previousX = 0;
let previousY = 0;
let rotationY = 0;
let rotationX = 0.35;

renderer.domElement.addEventListener("pointerdown",e=>{
  dragging = true;
  previousX = e.clientX;
  previousY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener("pointermove",e=>{
  if(!dragging) return;

  rotationY += (e.clientX-previousX)*0.005;
  rotationX += (e.clientY-previousY)*0.005;

  rotationX = Math.max(-1,Math.min(1,rotationX));

  previousX = e.clientX;
  previousY = e.clientY;
});

renderer.domElement.addEventListener("pointerup",()=>{
  dragging = false;
});

renderer.domElement.addEventListener("pointercancel",()=>{
  dragging = false;
});

// Zoom
renderer.domElement.addEventListener("wheel",e=>{
  camera.position.multiplyScalar(e.deltaY>0 ? 1.08 : 0.92);

  const distance = camera.position.length();
  if(distance<22) camera.position.setLength(22);
  if(distance>90) camera.position.setLength(90);
},{passive:true});

// Responsive rendering
function resize(){
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width/height;
  camera.updateProjectionMatrix();

  renderer.setSize(width,height);
}

window.addEventListener("resize",resize);

// Main animation
function animate(){
  requestAnimationFrame(animate);

  if(playing){
    planetObjects.forEach(p=>{
      p.angle += p.data.speed*0.002*speedMultiplier;
      p.orbit.rotation.y = p.angle;
      p.mesh.rotation.y += 0.01;
    });
  }

  // Apply drag rotation
  const radius = camera.position.length();

  camera.position.x = radius*Math.sin(rotationY)*Math.cos(rotationX);
  camera.position.y = radius*Math.sin(rotationX);
  camera.position.z = radius*Math.cos(rotationY)*Math.cos(rotationX);

  camera.lookAt(0,0,0);

  renderer.render(scene,camera);
}

animate();
