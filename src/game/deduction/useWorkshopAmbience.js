import { useState } from "react";
export function useWorkshopAmbience() {
  const [ambient,setAmbient]=useState(()=>{try{return localStorage.getItem("geo_workshop_ambient_v1")!=="off";}catch{return true;}});
  const toggle=()=>setAmbient(value=>{try{localStorage.setItem("geo_workshop_ambient_v1",value?"off":"on");}catch{/* Optional. */}return !value;});
  return [ambient,toggle];
}
