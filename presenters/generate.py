"""Generate the two editable Rive projects. Python 3.10+, Rive CLI 1.14."""
import os, subprocess, xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import TemporaryDirectory
rive = os.getenv("RIVE", "rive")
root = Path(__file__).resolve().parent
ink = "#160e24"
white = "#fffdf2"
pink = "#ff1465"
gold = "#ffda15"
def path(d,c=ink,w=3):
    return f'<path d="{d}" fill="{c}" stroke="{ink}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
def oval(x,y,a,b,c,w=3):
    return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{c}" stroke="{ink}" stroke-width="{w}"/>'
def group(name,*parts):
    return f'<g id="{name}">'+''.join(parts)+'</g>'
def draw(v):
    skin,shade,suit,dark,shirt,hair = (("#ffbe94","#ec875a","#1846fe","#17259c",pink,"#e9520a") if v else
        ("#dc7037","#ac4327",pink,"#9d1049","#20ded5","#100e16"))
    legs = path("M143 395 L220 400 L234 630 L216 630 L183 462 L141 630 L123 629 Z",suit)+path("M153 414 L211 411 L218 499 L184 461 L154 532Z",dark,0)
    shoes=""
    for x,k in [(133,-1),(225,1)]:
        shoes+=path(f"M{x-13*k} 598 h{26*k} v25 q{k*42} 6 {k*58} 26 h{-k*84} Z",ink if v else white)
    body =path("M135 218 Q7 188 63 288 L145 382 L129 414 L180 402 L236 427 L225 379 Q357 181 236 226Z",suit)
    body+=path("M64 263 Q84 333 176 375 L142 390 L147 380Z M210 375 L235 416 L195 396Z",dark,0)
    body+=path("M122 219 L230 221 L202 356Z",shirt)+path("M91 240 L132 222 L203 357 L229 219 L267 246 L237 254 L250 268 L202 363 L89 269 L122 264Z")
    body+=oval(196,378,6,9,ink)
    body+=path("M142 230 L146 167 L216 188 L212 236 L188 249Z",skin)+path("M145 191 L216 201 L211 232 L147 209Z",shade,0)
    body+=path("M185 244 L155 228 L157 263 L185 251 L214 265 L217 227Z",gold)+oval(185,246,7,9,gold)
    arm=path("M99 236 Q46 187 35 289 Q35 316 86 307 L99 291",suit)
    lower=path("M35 287 L21 386 L70 394 L88 290 Q70 265 35 287Z",suit)+path("M25 354 L75 361 L69 397 L21 389Z",shirt)+oval(36,372,4,4,ink)
    lower+=path("M33 388 Q11 421 36 432 L65 432 L61 393Z",skin)
    microphone=path("M37 410 L51 410 L47 451 L33 450Z","#96909e")+oval(40,452,23,29,"#c4c0ce")
    for y in range(440,469,7):
        microphone+=path(f"M24 {y} h32","none",3)
    lower+=group("Microphone",microphone)+path("M61 394 Q80 425 57 437 Q42 446 45 428 Q24 443 23 423 Q26 403 45 411 L51 404",skin)
    face=path(("M110 85 L219 67 L249 151 C310 135 337 228 255 227 Q162 224 122 163Z" if v else "M112 79 L231 54 L277 202 L139 217 L124 155Z"),skin)
    face+=path(("M137 164 Q179 222 269 220 Q188 230 137 164" if v else "M138 169 Q167 211 272 199 L141 214Z"),shade,0)
    if not v: face+=oval(246,128,26,27,skin)+path("M211 191 L230 189 L224 206Z")
    face+=oval(117,143,29,30,skin)+path("M102 143 Q118 116 132 151 Q113 139 119 156","none")
    if v:
        face+=path("M121 126 L96 105 L50 110 L94 72 L40 66 Q127 -2 212 19 C259 33 203 71 252 54 C288 35 249 18 250 38 C268 27 268 53 247 47 C220 34 270 -2 281 32 Q291 65 238 73 L197 59 L147 101 L141 144 L125 132Z",hair)
        face+=path("M68 58 Q136 20 192 25 L122 61 L141 64 L80 99 L114 65Z","#ffac46",0)+path("M258 188 Q278 207 264 224","none",2)
    else:
        face+=path("M117 118 L69 44 L235 14 L236 64 Q159 50 136 109 L135 128Z",hair)
    eyes=brows=""
    for x,y in [(171,110),(211,106)]:
        eyes+=oval(x,y,21,24,white)+oval(x+7,y+6,5,10,ink,1)
        brows+=path(f"M{x-23} {y-16} q12 -42 44 0 q-26 -19 -44 0",hair,3)
    nose=path("M199 127 Q225 127 268 99 Q254 135 213 135" if v else "M202 130 Q240 112 228 133 Q222 139 211 135",skin)
    grin=path("M158 140 Q195 160 245 133 Q226 198 174 161Z",white)+path("M185 150 l7 19 M209 149 l5 22 M229 143 l2 17","none",1.6)
    mouth=path("M165 142 Q207 159 241 138 Q238 191 210 187 Q188 185 165 142Z")+path("M174 146 Q207 157 237 142 L232 153 Q210 165 181 155Z",white,1)+path("M193 175 Q212 161 230 175 Q217 198 193 175Z",pink,1)
    # A sideways glance and a raised brow precede the two beats of laughter.
    glance=path("M147 100 L193 113 Q172 146 147 100Z M193 111 L234 91 Q227 133 193 111Z",white)
    glance+=oval(181,116,5,6,ink,1)+oval(221,105,5,7,ink,1)
    glance+=path("M140 87 Q153 40 191 89 Q161 66 140 87Z M193 97 Q224 85 233 73 Q230 97 193 97Z",hair)
    glance+=path("M147 118 l-10 3 M149 124 l-7 6 M232 114 l9 3","none",2.5)
    laugh=path("M151 130 C178 153 212 151 247 134 C237 181 212 198 178 165Z")
    laugh+=path("M157 135 Q193 158 243 138 L237 150 Q202 170 173 151Z",white,1)
    laugh+=path("M184 146 l4 11 M205 146 l2 12 M226 144 l-2 10","none",1.3)
    laugh+=path("M189 171 Q203 158 224 173 Q210 187 189 171Z",pink,1)
    laugh+=path("M146 137 Q148 126 158 129 M241 131 Q249 129 252 137","none",3)
    head=group("Head",face,group("Glance",glance),group("Laugh",laugh),group("Eyes",eyes),group("Lids",path("M149 112 Q149 79 174 81 Q193 80 192 108Z M192 108 Q188 77 211 77 Q234 77 233 104Z",skin,2)),group("Brows",brows),group("Smile",grin),group("Speech",mouth),group("Gasp",oval(211,164,15,20,ink)+oval(211,175,9,6,pink,0)),group("Frown",path("M166 174 Q172 138 201 144 Q240 139 242 174 Q207 161 166 174Z",white)+path("M173 157 Q202 151 237 157 M187 145 v22 M205 144 v22 M222 145 v22","none",1.5)+path("M145 107 Q126 137 144 137 Q157 134 145 107Z","#97e7fd",2)),nose)

    # Right arm, elbow and wrist share a local vertical rest axis.
    upper=path("M232 254 C227 199 309 200 306 251 L290 338 Q267 360 245 338Z",suit)
    sleeve=path("M245 332 Q266 301 290 332 L286 422 L248 422Z",suit)
    sleeve+=path("M245 404 H289 V429 H245Z",shirt)+oval(277,416,4,4,ink)
    # Fingers continue down the forearm's local axis. The thumb curls out.
    palm=path("M247 422 L286 422 Q289 431 299 435 C315 441 310 454 300 452 L288 448 L289 480 C289 492 275 494 274 482 L273 461 L273 489 C273 502 258 501 258 489 L257 461 L256 480 C255 492 242 489 242 479 L241 451 Q241 433 247 422Z",skin)
    palm+=path("M287 448 Q274 447 274 437","none",2)
    fist=path("M247 422 L286 422 Q292 429 294 441 Q299 457 288 463 Q281 468 274 464 Q265 472 257 466 Q244 468 240 457 Q236 435 247 422Z",skin)
    fist+=path("M257 466 L256 454 M274 464 L273 453","none",2)
    # The watch and back of the hand face the viewer together.
    watch_hand=fist
    fist+=path("M286 428 Q308 443 294 453 Q287 457 278 448 L266 442 Q261 433 272 433 L284 437",skin,2)
    card=path("M153 375 H281 V453 H153Z",gold)+path("M159 381 H275 V446 H159Z","#fff090",1)
    card+=path("M159 381 L275 446 H159Z","#ffc128",0)+path("M217 386 L197 416 H214 L207 439 L237 406 H219 L230 386Z",ink,1)
    thumb=path("M256 450 Q242 410 257 417 L274 439Z",skin)
    watch=path("M242 395 H292 V417 H242Z",ink)+oval(267,406,20,20,gold)+oval(267,406,15,15,white,1)+path("M267 395 V406 L276 408","none",3)
    point=path("M246 424 L286 424 Q289 435 301 447 Q308 457 296 461 L282 455 L282 495 C282 509 265 511 264 496 L262 465 Q251 470 246 461 Q234 459 238 444Z",skin)
    point+=path("M262 465 L262 450 M247 461 L248 448 M281 454 L272 446","none",2)
    hand=group("Wrist",group("Point",point),group("Palm",palm),group("Grip",fist),group("WatchHand",watch_hand),group("Card",card),group("Thumb",thumb))
    # Separate shoulder artwork from the arm chain so the chin always
    # covers the shoulders while the microphone and cards stay in front.
    shoulders=group("MicCap",arm)+group("ShoulderCap",upper)
    gesture=group("Shoulder",group("Forearm",sleeve,group("Watch",watch),hand))
    return '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><g id="Stage">'+group("FlyingCard",card)+group("Legs",legs)+shoes+group("Torso",body,shoulders,head,group("Mic",group("Elbow",lower)),gesture)+'</g></svg>'
# Seconds, upper-arm angle, absolute forearm angle, wrist, head, torso.
# Positive rotation swings the presenter's free hand in front of his jacket.
rest=(-.09,.025,0,.03,0)
hip=(-.75,.89,0,.03,0)
down=(0,0,-.8,0,0)
read=(-.33,2.13,-.09,.21,.04)
look=(-.32,2.23,.04,-.11,-.03)
high=(-1.95,-3.0,1.34,-.24,-.12)
out=(-1.15,-1.89,-1.4,-.08,-.03)
# The elbow bends inward for reading and outward for public gestures.
takes={
 "Welcome":[down,down,(-.6,-2.8,1.42,-.19,-.08),(-.55,-2.55,1.13,.09,.04),(-.5,-2.76,1.5,-.05,-.03),down,down],
 "Players":[rest,(0,.3,0,.16,.09),out,(-1.3,-1.7,-1.6,-.21,-.08),out,out,rest],
 "Question":[down,(0,.3,-.6,0,0),read,read,look,read,read,look,down],
 "QuestionPeek":[read,look,(-.4,2.59,-.04,.21,.03),(-.4,2.59,-.04,.21,.03),(-.72,2.08,.32,-.24,-.11),look,read],
 "QuestionBeat":[read,(-.51,1.77,.19,-.09,-.04),read,(-.52,1.65,.29,-.19,-.08),read,read,look,read],
 "QuestionAside":[look,read,read,(-1,2.17,.54,-.22,-.09),(-1,2.17,.54,-.22,-.09),(-.4,2.2,-.18,.03,.05),look],
 "AnswerSweep":[down,(-.26,-.32,-.5,.16,.09),high,high,(-1.1,-1.2,1.72,.23,.12),(-.9,-1.19,1.6,.14,.08),(-.9,-1.19,1.6,.14,.08),down],
 "AnswerFlip":[down,read,read,(-.94,3.54,1.51,-.14,-.07),(-.92,3.5,1.46,-.09,-.07),(-.76,2.18,1.41,.2,.11),(-.76,2.18,1.41,.2,.11),down],
 "AnswerStamp":[look,read,(-.52,3.02,0,-.13,-.04),(-.45,1.8,-.25,.25,.13),(-.53,2.12,-.11,.03,.06),(-.53,2.12,-.11,.03,.06),look],
 "AnswerFan":[down,(-.85,-1.95,1.58,-.04,-.06),(-1,-2.41,1.26,-.2,-.09),(-.82,-1.9,1.78,.09,.07),(-1,-2.42,1.25,-.2,-.09),down],
 "Lever":None,
 "Scores":[rest,out,(-1,-2.5,-2,-.21,-.07),out,(-1,-2.25,-2,.1,.05),out,rest],
 "Final":[down,read,read,look,(-.31,1.8,-.25,.18,.07),
          (-.55,2.38,.22,.07,.02),(-1.02,3.42,1.32,-.23,0),
          (-1.28,3.76,0,-.27,-.06),(-.95,3.27,0,-.14,-.045),
          (-.85,3.13,0,.02,0),(-.89,3.72,0,.12,.04),
          (-.86,3.09,0,-.12,-.04),(-.89,3.72,0,.12,.04),
          (-.86,3.09,0,-.1,-.03),(-.93,3.68,0,.05,.01),
          (-.75,4.78,0,.12,.04),(-.28,5.9,0,.08,.02),
          (-.09,6.31,0,.04,0),(-.09,6.31,0,.04,0)],
 "Pause":[hip,hip,(-.73,.91,0,-.23,-.05),hip,(.12,2.23,1.8,.34,.1),(.12,2.23,1.8,.34,.1),hip,(-.75,.93,0,-.19,-.06),hip],
 "WaitListen":[rest,(-1,-2.95,-3,.12,.1),(-1.15,-3.06,-3,.23,.14),(-1.15,-3.06,-3,.23,.14),(-.99,-2.91,-3,-.1,-.04),rest],
 "WaitTap":[hip,hip,(-.69,.81,0,.12,.04),hip,(-.68,.82,0,.12,.04),hip,(-.77,.91,0,-.22,-.09),hip],
 "WaitScan":[rest,(-.14,-.35,-.3,-.16,-.08),(-.75,-.85,-.9,.05,.03),(-.83,-1.02,-1,.21,.12),(-.74,-.83,-.91,-.16,-.04),rest],
}

# Wheel coordinates expressed on the unmirrored presenter artboard.
# Centre of the closed hand is 11 units beyond the wrist.
def pull():
    from math import atan2, acos, cos, sin, hypot
    frames=[]
    for frame in range(13):
        angle=.89-1.78*frame/12
        x,y=580-116*cos(angle)-371,386-116*sin(angle)-358
        length=hypot(x,y)
        direction=atan2(-x,y)
        upper=direction+acos((84**2+length**2-118**2)/(168*length))
        fore=direction-acos((118**2+length**2-84**2)/(236*length))
        frames.append((upper,fore,fore,-.16+.027*frame,0))
    return frames

takes["Lever"]=pull()
poses=["Idle","Tease","Surprise","Celebrate","Suspense","Talk",*takes]
def scene(board,v):
    pivots={"FlyingCard":(217,414),"Glance":(190,107),"Laugh":(200,137),"Card":(267,439),"Thumb":(267,439),"Legs":(180,611),"Shoulder":(267,248),"Forearm":(267,332),"Wrist":(267,439),"Elbow":(61,294),"Head":(171,209),"Torso":(182,406),"Mic":(73,251),"Eyes":(192,111),"Brows":(192,90),"Speech":(207,146)}
    for joint in ("Mic","Shoulder"):
        pivots[joint+"Cap"]=pivots[joint]
    ids={}
    def setup(node,origin=(0,0)):
        for child in list(node):
            name=child.get("name")
            if child.tag!="Node": continue
            ids[name]=f"0:{10+len(ids)}"
            child.set("id",ids[name])
            x,y=pivots.get(name,(0,0))
            child.set("x",str(x-origin[0]))
            child.set("y",str(y-origin[1]))
            wrap=ET.Element("Node",x=str(-x),y=str(-y),name=name+" art")
            wrap.extend(child)
            child[:]=[wrap]
            setup(wrap)
    setup(board)
    board[0].set("x","14")
    board[0].set("y","1310")
    # Extra overhead for the card beyond the usual 600 x 800 stage.
    board.set("height","2000")
    board.set("defaultStateMachineId","0:100")
    sub=ET.SubElement
    sm=sub(board,"StateMachine",name="Presenter",id="0:100")
    sub(sm,"StateMachineNumber",name="Mood",id="0:101")
    layer=sub(sm,"StateMachineLayer",name="Performance")
    sub(layer,"AnyState")
    sub(layer,"ExitState")
    sub(sub(layer,"EntryState"),"StateTransition",stateToId="0:200")
    for i,name in enumerate(poses):
        state=sub(layer,"AnimationState",animationId=f"0:{300+i}",id=f"0:{200+i}")
        for j in range(len(poses)):
            if i!=j:
                t=sub(state,"StateTransition",stateToId=f"0:{200+j}",duration="140")
                sub(t,"TransitionNumberCondition",inputId="0:101",opValue="equal",value=str(j))
        duration=[216,144,90,96,120,168][i] if i<6 else (360 if name=="Pause" else 210 if name.startswith("Wait") else 174 if name.startswith("Answer") else 228)
        if not v: duration=round(duration*.91)
        if name=="Lever": duration=60
        if name=="Final": duration=324 if v else 306
        anim=sub(board,"LinearAnimation",name=name,id=f"0:{300+i}",duration=str(duration),loopValue="0" if name in ("Lever","Final") else "loop")
        def switch(part,before,after,beat=6):
            obj=sub(anim,"KeyedObject",objectId=ids[part])
            prop=sub(obj,"KeyedProperty",propertyKey="18")
            for frame,value in ((0,before),(round(duration*beat/18),after)):
                sub(prop,"KeyFrameDouble",value=str(value),frame=str(frame),interpolationType="0")
        objects={}
        def key(part,k,*values):
            if part in ("Shoulder","Mic"):
                key(part+"Cap",k,*values)
            if part not in objects:
                objects[part]=sub(anim,"KeyedObject",objectId=ids[part])
            prop=sub(objects[part],"KeyedProperty",propertyKey=str(k))
            for n,val in enumerate(values):
                if 0<n<len(values)-1 and values[n-1]==val==values[n+1]: continue
                sub(prop,"KeyFrameDouble",value=str(val),frame=str(round(n*duration/max(1,len(values)-1))),interpolationType="linear")

        take=takes.get(name)
        question=name.startswith("Question")
        answer=name.startswith("Answer")
        card=question or answer or name in ("Welcome","Final")
        speaking=card or name in ("Scores","Players","Talk","Celebrate","Tease")
        waiting=name.startswith("Wait") or name in ("Pause","Idle")
        for part,visible in [("Lids",waiting),("Eyes",i!=1),("Brows",i!=1),("Glance",i==1),("Laugh",i==1),("Smile",not speaking and i not in (2,4)),("Speech",speaking and i!=1),("Frown",i==4),("Gasp",i==2),("Watch",name=="Pause"),("WatchHand",name=="Pause"),("Grip",card or name in ("Lever","WaitTap","Celebrate")),("Microphone",name!="Pause")]:
            if name=="Final" and part in ("Grip","Speech","Smile"): continue
            key(part,18,int(visible))
        point_frames=[0,0,1,1,1,1,1,0,0] if i==1 else [0]
        key("Point",18,*point_frames)
        if name!="Final": key("Palm",18,*(1-x if not card and name not in ("Lever","Pause","WaitTap","Celebrate") else 0 for x in point_frames))
        key("Glance",17,*([1,1,.96,.29,.88,.25,.87,1,1] if i==1 else [1]))
        key("Laugh",17,*([.51,.49,.63,1,.67,1,.71,.53,.51] if i==1 else [1]))
        if name=="Final":
            # Hand off the fully opaque prop in a single frame. Its centre
            # follows the wrist up to release, then spins freely in stage space.
            from math import sin,cos
            u,f,r,_,_=take[6]
            x=267-84*sin(u)-107*sin(f)-50*cos(r)+25*sin(r)
            y=248+84*cos(u)+107*cos(f)-50*sin(r)-25*cos(r)
            for part in ("Grip","Card","Thumb"): switch(part,1,0)
            for part in ("Palm","FlyingCard"): switch(part,0,1)
            switch("Speech",1,0,14)
            switch("Smile",0,1,14)
            times=[min(1,max(0,(k-6)/6)) for k in range(19)]
            key("FlyingCard",13,*(x+48*t for t in times))
            key("FlyingCard",14,*(y-2900*t+900*t*t for t in times))
            key("FlyingCard",15,*(r+15*t for t in times))
        else:
            key("FlyingCard",18,0)
            key("Card",18,int(card))
            key("Thumb",18,int(card))
        if not take:
            take=[
             [rest,(-.14,-.04,0,-.04,-.042),(-.19,-.08,0,-.12,-.073),
              (-.14,-.07,0,-.11,-.048),rest,(-.06,.07,0,.06,.045),
              (-.03,.12,0,.13,.073),(-.04,.09,0,.1,.047),rest],
             [rest,(-.12,-.16,0,-.12,-.04),(-.35,-1.48,0,.09,.04),
              (-.49,-1.76,0,-.21,.06),(-.31,-1.48,0,.13,.06),
              (-.48,-1.76,0,-.19,.06),(-.32,-1.46,0,.12,.06),
              (-.17,-.41,0,.05,.01),rest],
             [rest,out,(-.98,-1.96,-1.7,-.26,-.1),out,rest],
             [rest,high,(-.85,-1.7,0,.12,.08),high,rest],
             [rest,(-.16,-.04,0,.19,.08),rest,(-.24,-.21,0,-.16,-.05),rest],
             [rest,out,(-.97,-2.16,-1.91,-.16,-.06),out,rest]
            ][i]
        upper,fore,wrist,head,lean=zip(*take)
        key("Shoulder",15,*upper)
        key("Forearm",15,*(b-a for a,b in zip(upper,fore)))
        # Only the prop needs a screen-space angle. Never twist the hand
        # through a half turn just to keep the writing horizontal.
        key("Wrist",15,0)
        for part in ("Card","Thumb"):
            key(part,15,*(c-b if card else 0 for b,c in zip(fore,wrist)))
        reach=name=="AnswerSweep"
        key("Wrist",16,*([1,1,1,1,1.45,1.3,1.3,1] if reach else [1]))
        key("Wrist",17,*([1,1,1,1,1.45,1.3,1.3,1] if reach else [1]))
        key("Head",15,*(h*(1.17 if v else .94) for h in head))
        # Keep the feet planted while loading weight before the gesture.
        dip=[round(max(0,t)*125,2) for t in lean]
        # Sway from the ankles. Shoes stay planted and the two arms
        # counterbalance without ever reaching across the jacket.
        shifts=[0]
        if name=="Idle":
            shifts=[x*(1 if v else 1.16) for x in (0,-14,-21,-15,0,14,21,15,0)]
            dip=[8,4,0,4,8,4,0,4,8]
        key("Legs",15,*(x/205 for x in shifts))
        key("Torso",13,*(182+x for x in shifts))
        key("Torso",14,*(406+y for y in dip))
        key("Legs",17,*(round(1-y/205,4) for y in dip))
        key("Torso",15,*(t*(.86 if v else 1.15) for t in lean))
        key("Torso",17,*(1-t*(.42 if v else .62) for t in lean))
        key("Stage",13,*([104,80,40,40,40,40,104] if name=="Players" else [104]))
        key("Stage",14,*([1310,1272,1310,1272,1310] if i==3 else [1310]))
        eye=[.95,.85,1.18,.24,.98,.85][i] if i<6 else 1
        key("Eyes",17,*([eye]*12+[.13]+[eye]*12 if i not in (2,3,4) else [eye]))
        key("Brows",14,*(87+h*48 for h in head))
        key("Brows",15,*(h*(-.72 if v else .56) for h in head))
        key("Speech",17,*([.22,.92,.44,.68,.15,1,.25,.78,.28,1,.32,.6,.22]*2 if speaking else [1]))
        if name=="Final":
            key("Mic",15,-.1,-.1,-.12,-.16,-.11,-.12,-.1,-.1,-.03,.03)
            key("Elbow",15,-2.46,-2.48,-2.5,-2.48,-2.35,-2.44,-2.35,-2.41,-1.15,-.12)
        elif name=="Idle":
            key("Mic",15,.025,-.03,-.08,-.035,.025,.095,.15,.11,.025)
            key("Elbow",15,-.065,-.03,-.01,-.04,-.065,-.09,-.12,-.10,-.065)
        elif name=="Pause":
            key("Mic",15,.15,.32,.15)
            key("Elbow",15,-.91,-1.04,-.91)
        elif name=="Tease":
            key("Mic",15,-.04,-.09,-.13,-.09,-.04)
            key("Elbow",15,-2.14,-2.26,-2.07,-2.24,-2.14)
        elif speaking or name=="Lever":
            key("Mic",15,*(-.11-h*.4 for h in head))
            key("Elbow",15,*(-2.51+h*.23 for h in head))
        else:
            key("Mic",15,.03,.13,.03)
            key("Elbow",15,-.1,-.18,-.1)

    return board
for slug in ["vince-volt","jojo-boom"]:
    project=root/slug
    project.mkdir(exist_ok=True)
    (project/"rive.yaml").write_text("name: "+slug+"\n")
    with TemporaryDirectory() as tmp:
        svg=Path(tmp)/"design.svg"
        svg.write_text(draw(slug=="vince-volt"))
        subprocess.run([rive,"svg",str(svg)],check=True)
        doc=ET.parse(svg.with_suffix(".rml"))
        board=doc.getroot()[0]
        board.set("name",slug)
        scene(board,slug=='vince-volt')
        ET.indent(doc)
        doc.write(project/"scene.rml",encoding="unicode")
        subprocess.run([rive,str(project),"--screenshot="+str(project/"preview.png")],check=True)
