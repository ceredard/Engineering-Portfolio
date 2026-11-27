// =====================================================================
//  Camera Transform  -  Onshape FeatureScript
//
//  Pick an ORIGIN (mate connector recommended, or any point) and the
//  CAMERA (its center/lens plane, or a mate connector on the lens).
//  The feature reports the camera's XYZ offset and mount angles
//  relative to the origin, in the origin's frame.
//
//  Frame convention (WPILib / PhotonVision / Limelight style):
//      +X = forward, +Y = left, +Z = up
//  -> Orient your origin mate connector so its X points robot-forward
//     and its Z points up. If you pick a plain point, world axes are used.
//
//  Camera conventions:
//    - Plane: its normal is the view direction (use "Flip" if it points
//      backward). Location = plane/face centroid unless you pick a
//      "Lens point". Roll can't be determined from a plane alone.
//    - Mate connector: Z = view direction, Y = camera "up" (top of the
//      camera). Gives full yaw / pitch / roll.
//
//  Output: feature info banner, FeatureScript notices console (full
//  readout + WPILib Transform3d line), and Part Studio variables
//  #camX #camY #camZ #camYaw #camPitch #camRoll #camTilt.
//
//  SETUP: create a new Feature Studio, KEEP the two auto-generated
//  header lines (FeatureScript xxxx; import(...common.fs...)), and paste
//  everything below this comment block underneath them.
// =====================================================================

annotation { "Feature Type Name" : "Camera Transform",
             "Feature Type Description" : "Reports camera XYZ offset and mount angles relative to an origin." }
export const cameraTransform = defineFeature(function(context is Context, id is Id, definition is map)
    precondition
    {
        annotation { "Name" : "Origin (mate connector or point)",
                     "Filter" : BodyType.MATE_CONNECTOR || EntityType.VERTEX,
                     "MaxNumberOfPicks" : 1 }
        definition.origin is Query;

        annotation { "Name" : "Camera center plane (or mate connector)",
                     "Filter" : GeometryType.PLANE || BodyType.MATE_CONNECTOR,
                     "MaxNumberOfPicks" : 1 }
        definition.camera is Query;

        annotation { "Name" : "Flip view direction", "UIHint" : UIHint.OPPOSITE_DIRECTION }
        definition.flip is boolean;

        annotation { "Name" : "Lens point (optional)",
                     "Filter" : EntityType.VERTEX || BodyType.MATE_CONNECTOR,
                     "MaxNumberOfPicks" : 1 }
        definition.lensPoint is Query;
    }
    {
        if (isQueryEmpty(context, definition.origin))
            throw regenError("Select an origin (mate connector or point).", ["origin"]);
        if (isQueryEmpty(context, definition.camera))
            throw regenError("Select the camera's center plane or a mate connector.", ["camera"]);

        // ---------- Origin frame ----------
        const fr = getOriginFrame(context, definition.origin);

        // ---------- Camera direction, up, and location ----------
        var f;              // view direction (world)
        var up = undefined; // camera up (world), only from a mate connector
        var camPt;          // camera location (world)

        const camCs = try silent(evMateConnector(context, { "mateConnector" : definition.camera }));
        if (camCs != undefined)
        {
            f = camCs.zAxis;
            up = cross(camCs.zAxis, camCs.xAxis); // mate connector Y axis
            camPt = camCs.origin;
        }
        else
        {
            const pl = evPlane(context, { "face" : definition.camera });
            f = pl.normal;
            const c = try silent(evApproximateCentroid(context, { "entities" : definition.camera }));
            camPt = (c == undefined) ? pl.origin : c;
        }

        if (definition.flip)
            f = -f;

        if (!isQueryEmpty(context, definition.lensPoint))
            camPt = getPoint(context, definition.lensPoint);

        // ---------- Translation in origin frame ----------
        const d = camPt - fr.origin;
        const tx = dot(d, fr.x);
        const ty = dot(d, fr.y);
        const tz = dot(d, fr.z);

        // ---------- Rotation in origin frame ----------
        const fl = normalize(vector(dot(f, fr.x), dot(f, fr.y), dot(f, fr.z)));
        const horiz = sqrt(fl[0] * fl[0] + fl[1] * fl[1]);

        var yaw = 0 * degree;
        if (horiz > 1e-9)
            yaw = atan2(fl[1], fl[0]);              // + = turned left (CCW from above)

        const tilt = atan2(fl[2], horiz);           // + = tilted UP (intuitive)
        const pitch = -tilt;                        // WPILib pitch (+ = nose DOWN)

        var roll = undefined;
        if (up != undefined && horiz > 1e-9)
        {
            const y0 = normalize(cross(vector(0, 0, 1), fl)); // level "left"
            const z0 = cross(fl, y0);                         // level "up"
            const ul = vector(dot(up, fr.x), dot(up, fr.y), dot(up, fr.z));
            roll = atan2(-dot(ul, y0), dot(ul, z0));          // + = right-hand about view axis
        }

        // ---------- Variables ----------
        setVariable(context, "camX", tx);
        setVariable(context, "camY", ty);
        setVariable(context, "camZ", tz);
        setVariable(context, "camYaw", yaw);
        setVariable(context, "camPitch", pitch);
        setVariable(context, "camTilt", tilt);
        setVariable(context, "camRoll", roll == undefined ? 0 * degree : roll);

        // ---------- Debug visuals (shown while feature is open) ----------
        addDebugLine(context, fr.origin, camPt, DebugColor.BLUE);
        addDebugLine(context, camPt, camPt + f * 4 * inch, DebugColor.RED);

        // ---------- Report ----------
        const rollDeg = (roll == undefined) ? 0 : roll / degree;
        const rollStr = (roll == undefined) ? "n/a (plane)" : fmt(rollDeg, 0.01) ~ " deg";

        reportFeatureInfo(context, id,
            "X " ~ fmt(tx / inch, 0.001) ~ " in, Y " ~ fmt(ty / inch, 0.001) ~ " in, Z " ~ fmt(tz / inch, 0.001) ~ " in" ~
            "  |  Yaw " ~ fmt(yaw / degree, 0.01) ~ ", Tilt up " ~ fmt(tilt / degree, 0.01) ~ ", Roll " ~ rollStr);

        println("================ CAMERA TRANSFORM ================");
        if (!fr.isMC)
            println("NOTE: origin is a point, so WORLD axes are used. Use a mate connector (X fwd, Z up) for robot axes.");
        println("Translation (in):  X = " ~ fmt(tx / inch, 0.001) ~ "   Y = " ~ fmt(ty / inch, 0.001) ~ "   Z = " ~ fmt(tz / inch, 0.001));
        println("Translation (m):   X = " ~ fmt(tx / meter, 0.0001) ~ "   Y = " ~ fmt(ty / meter, 0.0001) ~ "   Z = " ~ fmt(tz / meter, 0.0001));
        println("Translation (mm):  X = " ~ fmt(tx / millimeter, 0.01) ~ "   Y = " ~ fmt(ty / millimeter, 0.01) ~ "   Z = " ~ fmt(tz / millimeter, 0.01));
        println("Yaw   = " ~ fmt(yaw / degree, 0.01) ~ " deg   (+ = turned left)");
        println("Tilt  = " ~ fmt(tilt / degree, 0.01) ~ " deg   (+ = pointed up)");
        println("Pitch = " ~ fmt(pitch / degree, 0.01) ~ " deg   (WPILib sign: + = pointed down)");
        println("Roll  = " ~ rollStr);
        println("View dir (origin frame): [" ~ fmt(fl[0], 0.0001) ~ ", " ~ fmt(fl[1], 0.0001) ~ ", " ~ fmt(fl[2], 0.0001) ~ "]");
        println("--- WPILib ---");
        println("new Transform3d(new Translation3d(" ~ fmt(tx / meter, 0.0001) ~ ", " ~ fmt(ty / meter, 0.0001) ~ ", " ~ fmt(tz / meter, 0.0001) ~ "), " ~
                "new Rotation3d(Math.toRadians(" ~ fmt(rollDeg, 0.01) ~ "), Math.toRadians(" ~ fmt(pitch / degree, 0.01) ~ "), Math.toRadians(" ~ fmt(yaw / degree, 0.01) ~ ")));");
        println("==================================================");
    });

// Origin frame: mate connector -> its axes; point -> world axes
function getOriginFrame(context is Context, q is Query) returns map
{
    const cs = try silent(evMateConnector(context, { "mateConnector" : q }));
    if (cs != undefined)
    {
        return { "origin" : cs.origin, "x" : cs.xAxis, "y" : cross(cs.zAxis, cs.xAxis), "z" : cs.zAxis, "isMC" : true };
    }
    return { "origin" : evVertexPoint(context, { "vertex" : q }),
             "x" : vector(1, 0, 0), "y" : vector(0, 1, 0), "z" : vector(0, 0, 1), "isMC" : false };
}

// Point from a vertex or mate connector
function getPoint(context is Context, q is Query) returns Vector
{
    const cs = try silent(evMateConnector(context, { "mateConnector" : q }));
    if (cs != undefined)
        return cs.origin;
    return evVertexPoint(context, { "vertex" : q });
}

function fmt(v is number, precision is number) returns string
{
    return toString(roundToPrecision(v, precision));
}
