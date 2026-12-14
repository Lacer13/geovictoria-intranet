const finite = value => Number.isFinite(value) ? Math.max(0,value) : 0;

// Cosmetic acting only: never changes coordinates, facing, speed or visibility.
// A local clock avoids restarting the gait on each server snapshot.
export function createGuardianPerformance(personality=0){
  let previous=null,pose=null,seconds=0,walking=0;
  const phase=(Math.abs(personality)%12)*.43,cadence=7.8+(Math.abs(personality)%4)*.35;
  return {
    sample(now,motion,{animate=true,reduced=false}={}){
      const time=finite(now),dt=previous===null?0:Math.max(0,Math.min(.1,(time-previous)/1000));previous=time;
      if(pose!==motion.pose){pose=motion.pose;seconds=["power","damage","defeat"].includes(pose)?finite(motion.seconds):0;}
      else if(animate&&!reduced)seconds+=dt;
      if(animate&&!reduced)walking+=((pose==="moving"?1:0)-walking)*(1-Math.exp(-dt*14));
      if(reduced){walking=0;return {pose,seconds:0,transform:"translate(0 0)",shadow:1,work:1};}
      const gait=seconds*cadence+phase,rest=seconds*2+phase;
      const working=pose==="working",reacting=["power","damage","defeat"].includes(pose);
      const lift=reacting?0:walking*(1.4+Math.abs(Math.sin(gait))*1.8)+(1-walking)*(working?.45*Math.sin(seconds*9):.55*Math.sin(rest));
      const lean=reacting?0:walking*(1.7+Math.sin(gait)*1.6)+(working?.85*Math.sin(seconds*7):.4*Math.sin(rest));
      const squash=reacting?1:1+walking*Math.sin(gait*2)*.012;
      return {pose,seconds,transform:`translate(0 ${(-lift).toFixed(3)}) rotate(${lean.toFixed(3)} 0 -12) scale(${squash.toFixed(4)} ${(2-squash).toFixed(4)})`,shadow:1-lift*.018,work:working?.65+.35*Math.abs(Math.sin(seconds*4)):1};
    }
  };
}
