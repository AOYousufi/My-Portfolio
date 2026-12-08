app.beginUndoGroup("Going to Volleyball After Leg Day");

var comp = app.project.items.addComp(
  "Going to Volleyball After Leg Day",
  1080,
  1920,
  1,
  35,
  30
);

comp.bgColor = [0.03, 0.025, 0.06];

function addText(txt, size, x, y, start, dur) {
  var t = comp.layers.addText(txt);
  t.startTime = start;
  t.inPoint = start;
  t.outPoint = start + dur;

  var td = t.property("Source Text").value;
  td.fontSize = size;
  td.fillColor = [1, 1, 1];
  td.justification = ParagraphJustification.CENTER_JUSTIFY;
  t.property("Source Text").setValue(td);

  t.property("Position").setValue([x, y]);
  t.property("Scale").setValueAtTime(start, [20, 20]);
  t.property("Scale").setValueAtTime(start + 0.25, [100, 100]);
  t.property("Opacity").setValueAtTime(start, 0);
  t.property("Opacity").setValueAtTime(start + 0.2, 100);
  t.property("Opacity").setValueAtTime(start + dur - 0.3, 100);
  t.property("Opacity").setValueAtTime(start + dur, 0);

  return t;
}

function solid(name, color, w, h, x, y, z) {
  var l = comp.layers.addSolid(color, name, w, h, 1);
  l.threeDLayer = true;
  l.property("Position").setValue([x, y, z || 0]);
  return l;
}

function shapeLine(name, points, stroke, width, start, end) {
  var s = comp.layers.addShape();
  s.name = name;
  s.inPoint = start || 0;
  s.outPoint = end || 35;
  s.threeDLayer = true;

  var group = s.property("Contents").addProperty("ADBE Vector Group");
  var path = group.property("Contents").addProperty("ADBE Vector Shape - Group");
  var p = new Shape();
  p.vertices = points;
  p.inTangents = [];
  p.outTangents = [];
  p.closed = false;
  path.property("Path").setValue(p);

  var st = group.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  st.property("Color").setValue(stroke);
  st.property("Stroke Width").setValue(width);

  return s;
}

function circle(name, x, y, r, color, start, end) {
  var s = comp.layers.addShape();
  s.name = name;
  s.inPoint = start || 0;
  s.outPoint = end || 35;
  s.threeDLayer = true;
  var group = s.property("Contents").addProperty("ADBE Vector Group");
  var ell = group.property("Contents").addProperty("ADBE Vector Shape - Ellipse");
  ell.property("Size").setValue([r, r]);
  var stroke = group.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  stroke.property("Color").setValue(color);
  stroke.property("Stroke Width").setValue(10);
  s.property("Position").setValue([x, y, 0]);
  return s;
}

function addStickman(prefix, x, y, start, end) {
  var head = circle(prefix + " Head", x, y - 150, 100, [1,1,1], start, end);
  var body = shapeLine(prefix + " Body", [[0,0],[0,170]], [1,1,1], 12, start, end);
  body.property("Position").setValue([x, y - 90, 0]);

  var armL = shapeLine(prefix + " Arm L", [[0,0],[-80,90]], [1,1,1], 10, start, end);
  armL.property("Position").setValue([x, y - 30, 0]);

  var armR = shapeLine(prefix + " Arm R", [[0,0],[80,90]], [1,1,1], 10, start, end);
  armR.property("Position").setValue([x, y - 30, 0]);

  var legL = shapeLine(prefix + " Leg L", [[0,0],[-70,150]], [1,1,1], 10, start, end);
  legL.property("Position").setValue([x, y + 80, 0]);

  var legR = shapeLine(prefix + " Leg R", [[0,0],[70,150]], [1,1,1], 10, start, end);
  legR.property("Position").setValue([x, y + 80, 0]);

  var nullObj = comp.layers.addNull();
  nullObj.name = prefix + " Controller";
  nullObj.threeDLayer = true;
  nullObj.inPoint = start || 0;
  nullObj.outPoint = end || 35;
  nullObj.property("Position").setValue([0,0,0]);

  head.parent = nullObj;
  body.parent = nullObj;
  armL.parent = nullObj;
  armR.parent = nullObj;
  legL.parent = nullObj;
  legR.parent = nullObj;

  return nullObj;
}

/* Background fake 3D room */
solid("Deep Purple Back Wall", [0.05,0.04,0.12], 1600, 2600, 540, 960, 900);
solid("Floor Shadow", [0.015,0.01,0.025], 1600, 700, 540, 1600, 600);
solid("Moon Window Glow", [0.08,0.12,0.3], 350, 500, 790, 520, 500);

/* Bed */
solid("Bed Base", [0.12,0.08,0.16], 520, 170, 300, 1330, 100);
solid("Pillow", [0.85,0.85,0.95], 180, 90, 185, 1230, 90);
solid("Blanket", [0.25,0.13,0.35], 420, 180, 330, 1270, 80);

/* Stairs */
for (var i = 0; i < 9; i++) {
  var step = solid("3D Stair Step " + (i+1), [0.08 + i*0.01, 0.07, 0.13 + i*0.01], 650 - i*35, 80, 540, 1560 - i*95, -i*100);
  step.property("Rotation X").setValue(6);
}

for (var r = 0; r < 2; r++) {
  var rail = shapeLine("Stair Railing " + r, [[-300,0],[300,-650]], [0.5,0.45,0.8], 8, 0, 35);
  rail.property("Position").setValue([540 + (r === 0 ? -280 : 280), 1480, -200]);
}

/* Volleyball court background */
solid("Court Floor", [0.07,0.08,0.15], 1400, 700, 540, 1550, -900);
solid("Court Back Wall", [0.03,0.04,0.09], 1500, 1700, 540, 800, -1200);
shapeLine("Volleyball Net", [[-420,0],[420,0]], [0.9,0.9,1], 8, 0, 35).property("Position").setValue([540, 980, -800]);

/* Character */
var man = addStickman("Pain Stickman", 540, 1180, 0, 35);

/* Animation */
var pos = man.property("Position");
var scale = man.property("Scale");
var rot = man.property("Rotation");

pos.setValueAtTime(0, [0,0,0]);
scale.setValueAtTime(0, [100,100,100]);

/* Scene 1 collapse */
pos.setValueAtTime(1.5, [0,0,0]);
pos.setValueAtTime(2.2, [0,130,0]);
rot.setValueAtTime(1.6, 0);
rot.setValueAtTime(2.2, -18);

/* Scene 3 stairs painful movement */
pos.setValueAtTime(8, [0,0,0]);
pos.setValueAtTime(13, [0,-500,-600]);
rot.setValueAtTime(8, -8);
rot.setValueAtTime(9, 8);
rot.setValueAtTime(10, -8);
rot.setValueAtTime(11, 8);
rot.setValueAtTime(12, -8);

/* Scene 4 court */
pos.setValueAtTime(17, [0,-150,-900]);
scale.setValueAtTime(17, [90,90,90]);

/* Tiny jump */
pos.setValueAtTime(23, [0,-150,-900]);
pos.setValueAtTime(24, [0,-180,-900]);
pos.setValueAtTime(24.5, [0,-150,-900]);

/* Final dead */
rot.setValueAtTime(28, 90);
pos.setValueAtTime(28, [0,250,-850]);

/* Ball */
var ball = circle("Volleyball", -200, 900, 110, [1,0.9,0.3], 21, 26);
ball.property("Position").setValueAtTime(21, [-300, 900, -700]);
ball.property("Position").setValueAtTime(23.7, [540, 800, -700]);
ball.property("Position").setValueAtTime(24.2, [900, 760, -700]);

/* Ghost soul */
var ghost = circle("Soul Leaving Body", 540, 930, 95, [0.4,0.8,1], 18, 22);
ghost.property("Opacity").setValueAtTime(18, 0);
ghost.property("Opacity").setValueAtTime(18.5, 65);
ghost.property("Position").setValueAtTime(18.5, [540,930,-700]);
ghost.property("Position").setValueAtTime(21.5, [540,430,-700]);
ghost.property("Opacity").setValueAtTime(21.5, 0);
ghost.property("Effects").addProperty("ADBE Glow");

/* Text */
addText("POV: you trained legs yesterday...", 62, 540, 220, 0.3, 2.7);
addText("DAY AFTER LEG DAY", 78, 540, 330, 2.5, 2.5);
addText("Volleyball at 7?", 72, 540, 480, 5.5, 3);
addText("SEEN 7:01 PM", 55, 540, 620, 6.7, 2);
addText("Every step is a boss fight", 56, 540, 250, 9, 3);
addText("Coach: warm up with sprints.", 58, 540, 330, 16.5, 3.2);
addText("SOUL LEFT THE SERVER", 66, 540, 250, 19, 2.8);
addText("Jump power: 2cm", 72, 540, 260, 23.5, 3);
addText("Never skipping leg day again.", 64, 540, 420, 29, 3.2);
addText("...probably", 70, 540, 540, 32.2, 2.5);

/* Particles */
for (var p = 0; p < 45; p++) {
  var dot = solid("Dust Particle " + p, [0.5,0.5,0.9], 8, 8, Math.random()*1080, Math.random()*1920, Math.random()*-900);
  dot.property("Opacity").setValue(Math.random()*35 + 10);
  dot.property("Position").setValueAtTime(0, [Math.random()*1080, Math.random()*1920, Math.random()*-900]);
  dot.property("Position").setValueAtTime(35, [Math.random()*1080, Math.random()*1920, Math.random()*-900]);
}

/* Camera */
var cam = comp.layers.addCamera("Cinematic Camera", [540, 960]);
cam.property("Position").setValueAtTime(0, [540, 960, -1600]);
cam.property("Position").setValueAtTime(3, [540, 900, -1200]);
cam.property("Position").setValueAtTime(7, [540, 960, -1500]);
cam.property("Position").setValueAtTime(12, [540, 1100, -950]);
cam.property("Position").setValueAtTime(18, [540, 930, -1150]);
cam.property("Position").setValueAtTime(24, [540, 870, -700]);
cam.property("Position").setValueAtTime(31, [540, 1100, -1100]);

cam.property("Point of Interest").setValueAtTime(0, [540, 960, 0]);
cam.property("Point of Interest").setValueAtTime(35, [540, 1000, -700]);

/* Adjustment layer style */
var adj = comp.layers.addSolid([1,1,1], "Cinematic Glow Adjustment", 1080, 1920, 1);
adj.adjustmentLayer = true;
adj.moveToBeginning();

var glow = adj.property("Effects").addProperty("ADBE Glow");
glow.property("Glow Threshold").setValue(60);
glow.property("Glow Radius").setValue(35);
glow.property("Glow Intensity").setValue(0.7);

var blur = adj.property("Effects").addProperty("ADBE Motion Blur");
try {
  comp.motionBlur = true;
} catch(e) {}

/* Camera shake null expression */
var shake = comp.layers.addNull();
shake.name = "Camera Shake Controller";
shake.threeDLayer = true;
shake.property("Position").expression =
"amp = 0;\n" +
"if (time > 2 && time < 2.5) amp = 35;\n" +
"if (time > 9 && time < 13) amp = 18;\n" +
"if (time > 23.7 && time < 24.3) amp = 45;\n" +
"[wiggle(8, amp)[0], wiggle(8, amp)[1], value[2]];";

cam.parent = shake;

/* Scene markers */
comp.markerProperty.setValueAtTime(0, new MarkerValue("Bedroom collapse"));
comp.markerProperty.setValueAtTime(5.5, new MarkerValue("Text message panic"));
comp.markerProperty.setValueAtTime(8, new MarkerValue("Stairs pain sequence"));
comp.markerProperty.setValueAtTime(16.5, new MarkerValue("Volleyball court reveal"));
comp.markerProperty.setValueAtTime(23, new MarkerValue("Tiny jump fail"));
comp.markerProperty.setValueAtTime(29, new MarkerValue("Ending punchline"));

app.endUndoGroup();