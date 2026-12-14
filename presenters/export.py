"""Small independent RIVE 7 serializer for the subset used in these two scenes."""
import json
import struct
from functools import cache
import os
from pathlib import Path
rive=os.getenv("RIVE","rive")
root=Path(__file__).resolve().parent
import subprocess
import xml.etree.ElementTree as ET

@cache
def schema(tag):
    data=json.loads(subprocess.check_output([rive,"schema",tag,"--json"]))
    return data["typeKey"],{p["name"]:p for p in data["properties"]}

def uint(i):
    return bytes([i]) if i<128 else bytes([128|(i&127)])+uint(i>>7)

def export(board):
    ids={"0:100":0,"0:101":0}
    out=bytearray(b"RIVE\x07\0\0\0")
    def write(tag,attrs):
        kind,props=schema(tag)
        out.extend(uint(kind))
        for key,value in attrs.items():
            if key=="id": continue
            prop=props[key]
            out.extend(uint(prop["key"]))
            t=prop["type"]
            if t=="String":
                b=value.encode()
                out.extend(uint(len(b))+b)
            elif t=="double": out.extend(struct.pack("<f",float(value)))
            elif t.lower()=="color": out.extend(struct.pack("<I",int(value,16)))
            elif t=="Id": out.extend(uint(ids[value] if isinstance(value,str) else value))
            elif t=="bool": out.append(int(value=="true"))
            else: out.extend(uint(int({"loop":1,"equal":0,"linear":1,"round":1}.get(value,value))))
        out.append(0)
    write("Backboard",{})
    components=[]
    def visit(node,parent=None):
        idx=len(components)
        components.append(node)
        if node.get("id"): ids[node.get("id")]=idx
        write(node.tag,dict(node.attrib,**({} if parent is None else {"parentId":parent})))
        for child in node:
            if child.tag not in ("LinearAnimation","StateMachine"): visit(child,idx)
    visit(board)
    for i,anim in enumerate(board.findall("LinearAnimation")):
        ids[anim.get("id")]=i
        for el in anim.iter(): write(el.tag,el.attrib)
    sm=board.find("StateMachine")
    for n,state in enumerate(sm.find("StateMachineLayer")):
        if state.get("id"): ids[state.get("id")]=n
    for el in sm.iter(): write(el.tag,el.attrib)
    return out

dest=root.parent/"apps/web/app/presenters"
dest.mkdir(parents=True,exist_ok=True)
for slug in ("vince-volt","jojo-boom"):
    board=ET.parse(root/slug/"scene.rml").getroot()[0]
    (dest/(slug+".riv")).write_bytes(export(board))
