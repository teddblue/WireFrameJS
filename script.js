var winWidth = 480;
var winHeight = 360;
const div = document.getElementById("NicksGame");
const canvas = document.createElement("canvas");
canvas.width = winWidth;
canvas.height = winHeight;
canvas.style = "image-rendering: pixelated; image-rendering: crisp-edges"
const pen = canvas.getContext("2d");
pen.fillRect(0, 0, 480, 360);
div.appendChild(canvas);
const menu = document.createElement("div");
menu.innerHTML += '<input type="text", id="modelImport", name="modelImport">';
menu.innerHTML += '<input type="button", id="importButton", value="import", onClick="importModel()"/>'
menu.innerHTML += '<button id="clear", onclick="clearSpace()">clear</button>'
menu.innerHTML += '<button id="fulscreen", onclick="fullscreen()">⛶</button>'
menu.innerHTML += '<p id="message">hello</p>'
//for collapse use "⮌"
div.appendChild(menu);
function fullscreen() {
	if (canvas.webkitRequestFullScreen) {
		canvas.webkitRequestFullScreen();
	} else {
		canvas.mozRequestFullScreen();
	}
}

// Geometry Data
const pi = Math.PI

var VertList = [
	[0, -1, 1],
	[1, 1, 0],
	[-1, 1, 0],
	[-1, 1, 2],
	[1, 1, 2]
]
var PolyList = [
	[0, 1, 2],
	[0, 2, 3],
	[0, 3, 4],
	[0, 4, 1]
]

// Geometry functions
function Transform(A, v) {
	//console.log(A)
	return(
		[
			(A[0]*v[0] + A[1]*v[1] + A[2]*v[2]),
			(A[3]*v[0] + A[4]*v[1] + A[5]*v[2]),
			(A[6]*v[0] + A[7]*v[1] + A[8]*v[2])
		]
	)
}
function VectorAdd(a, b) {
	return(
		[
			(a[0] + b[0]),
			(a[1] + b[1]),
			(a[2] + b[2])
		]
	)
}
function VectorSub(a, b) {
	return(
		[
			(a[0] - b[0]),
			(a[1] - b[1]),
			(a[2] - b[2])
		]
	)
}
function Magnitude(v, x){
	return([v[0]*x, v[1]*x, v[2]*x]);
}

function VectorRotX(v, d){
	/*
	Rotate vector v on x axis by angle d
	*/
	var c = Math.cos(d);
	var s = Math.sin(d);
	return(Transform(
		[
			1, 0, 0,
			0, c, -s,
			0, s, c
		],
		v
	))
}
function VectorRotY(v, d){
	/*
	Rotate vector v on y axis by angle d
	*/
	var c = Math.cos(d);
	var s = Math.sin(d);
	return(Transform(
		[
			c, 0, s,
			0, 1, 0,
			-s, 0, c
		],
		v
	))
}
function VectorRotZ(v, d){
	/*
	Rotate vector v on z axis by angle d
	*/
	var c = Math.cos(d);
	var s = Math.sin(d);
	return(Transform(
		[
			c,-s, 0,
			s, c, 0,
			0, 0, 1
		],
		v
	))
}
function VectorRot(a, b) {
	a = VectorRotX(a, b[0])
	a = VectorRotY(a, b[1])
	a = VectorRotZ(a, b[2])
	
	return (a)
}

// Drawing
function VectorCast(v) {
	const f = winWidth
	const s = f/v[2]; //scale factor
	v = Transform([s,0,0,0,s,0,0,0,0],v);
	v = VectorAdd(v, [winWidth/2,winHeight/2,0])
	return v;
}
function VectorDraw(v) {
	v = VectorRot(VectorSub(v, Cam.pos), VectorSub([0,0,0], Cam.rot));
	v = VectorCast(v);
	var size = 4;
	pen.fillStyle = "green";
	//console.log(v)
	pen.fillRect(
		Math.floor(v[0]) - Math.floor(size/2),
		Math.floor(v[1]) - Math.floor(size/2),
		size,
		size
	);
}
function EdgeDraw(a, b){
	/*
		Draw an Edge between 2 3d vectors
	*/
	a = VectorRot(VectorSub(a, Cam.pos), VectorSub([0,0,0], Cam.rot));
	a = VectorCast(a);
	b = VectorRot(VectorSub(b, Cam.pos), VectorSub([0,0,0], Cam.rot));
	b = VectorCast(b);
	var size = 2;
	pen.strokeStyle = "lime";
	pen.beginPath();
	pen.moveTo(a[0], a[1]);
	pen.lineTo(b[0], b[1]);
	pen.stroke();
}

// Control
var Cam = {
	pos: [0,0,-10],
	rot: [0,0,0],
	turn: 1,
	move: 10
}
var Keys = {}
var Mouse = { x: 0, y: 0, z: 0, b1: 0, b2: 0, b3: 0 }
document.addEventListener('keydown', (event) => {
	if (Keys[event.key]) {
		Keys[event.key] += 1;
	} else {
		Keys[event.key] = 1;
	}
}, false);
document.addEventListener('keyup', (event) => {
	Keys[event.key] = 0;
}, false);
document.addEventListener('mousemove', (event) => {
	Mouse.x = event.movementX;
	Mouse.y = event.movementY;
}, false);
canvas.addEventListener("click", async () => {
	await canvas.requestPointerLock();
});
function checkControls(DTime) {
	var turn = [
		(Keys["ArrowDown"] > 0) - (Keys["ArrowUp"] > 0),
		(Keys["ArrowLeft"] > 0) - (Keys["ArrowRight"] > 0),
		0 //(Keys["u"]>0) - (Keys["o"]>0)
	];
	if (document.pointerLockElement == canvas) {
		turn = [
			Mouse.y / 20,
			Mouse.x / -20,
			0
		];
	}

	//TODO: fix vertical camera rotation (2d vector to 3d)
	//turn = VectorRotY(turn, VectorSub([0,0,0],Cam.rot)[1]);
	
	//Cam.rot[0] -= turn[0] * Cam.turn * DTime / 1000;
	Cam.rot[1] -= turn[1] * Cam.turn * DTime / 1000;
	//Cam.rot[2] -= turn[2] * Cam.turn * DTime / 1000;

	var move = [
		(Keys["a"] > 0) - (Keys["d"] > 0),
		(Keys["e"] > 0) - (Keys["q"] > 0),
		(Keys["s"] > 0) - (Keys["w"] > 0)
	];
	move = VectorRotY(move, Cam.rot[1]);
	Cam.pos[0] -= move[0] * Cam.move * DTime / 1000;;
	Cam.pos[1] -= move[1] * Cam.move * DTime / 1000;;
	Cam.pos[2] -= move[2] * Cam.move * DTime / 1000;;

	Mouse.x = 0
	Mouse.y = 0
}

// I/O
function importModel() {
	const text = document.getElementById("modelImport").value;
	//console.log(text)
	if (!text) {
		console.log("file not found");
		return (null);
	}
	const data = text.split(" ");
	const startVert = VertList.length;
	const startPoly = PolyList.length;
	var dataChunk = [];
	var mode = "";
	var newMesh = new Mesh
	for (let i = 0; i < data.length; i++) {
		if (data[i] != "#" && data[i] !== "") {
			if (data[i] == "v" || data[i] == "vn" || data[i] == "f" || i - 1 == data.length) {
				if (mode == "v") {
					const item = [
						parseFloat(dataChunk[0]),
						parseFloat(dataChunk[1]),
						parseFloat(dataChunk[2])
					];
					VertList.push(item);
					newMesh.Verts.push(VertList.length - 1);
				} else if (mode == "f") {
					var pointA = parseInt(dataChunk[0].split("/")[0]) - 1 + startVert;
					var pointB = parseInt(dataChunk[1].split("/")[0]) - 1 + startVert;
					var pointC = parseInt(dataChunk[2].split("/")[0]) - 1 + startVert;
					PolyList.push([pointA, pointB, pointC]);
				}
				dataChunk = [];
				mode = data[i];
			} else {
				dataChunk.push(data[i]);
			}
		}
	}
	newMesh.DPos[2] = .01;
	newMesh.DRot[2] = (2 * pi) / 120;
	console.log(newMesh);
	MeshList.push(newMesh);
}
function showMessage(s) {
	document.getElementById("message").innerHTML = s;
}
function runCommand() {
	
}

var Scene = [
	{
		v:[
			[0, -1, 1],
			[1, 1, 0],
			[-1, 1, 0],
			[-1, 1, 2],
			[1, 1, 2]
		],
		p:[
			[0, 1, 2],
			[0, 2, 3],
			[0, 3, 4],
			[0, 4, 1]
		]
	}
]
// Gameloop
function drawVerts(verts){
	for(let i=0; i<verts.length; i++){
		const v = verts[i];//VectorRot(VectorSub(VertList[i], Cam.pos), VectorSub([0,0,0], Cam.rot));
		VectorDraw(v);
	}
}
function drawEdges(verts, polys){
	for(let i=0; i<polys.length; i++){
		const p = polys[i];//VectorRot(VectorSub(VertList[i], Cam.pos), VectorSub([0,0,0], Cam.rot));
		const l = p.length;
		for(let j=0; j<p.length; j++){
			EdgeDraw(verts[p[j]], verts[p[(j+1)%l]]);
		}
	}
}
function drawScene(cam, verts, polys){
	pen.fillStyle = "black"
	pen.fillRect(0, 0, winWidth, winHeight)
	for(let i=0; i<Scene.length; i++){
		drawVerts(Scene[i].v);
		drawEdges(Scene[i].v, Scene[i].p)
	}
	//drawVerts(verts);
	//drawPolys();
}
function MainLoop(timestamp) {
	var DTime = timestamp - lastRender;
	checkControls(DTime);
	drawScene([10,0,-10,0,10,-250,0,0,10], VertList, PolyList);
	lastRender = timestamp;
	showMessage("pos: "+Cam.pos+"\nrot: "+Cam.rot);
	window.requestAnimationFrame(MainLoop);
	//if (MeshList[1]) {
		//movMesh(MeshList[1], MeshList[1].DPos);
		//rotMesh(MeshList[1], MeshList[1].DRot);
	//}
};
var lastRender = 0;
window.requestAnimationFrame(MainLoop);