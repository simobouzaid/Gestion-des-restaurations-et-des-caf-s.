import { useState } from "react";

export default function Chat() {
    const[v,setV] = useState(0);
    
    const ugmt = ()=>{
         setV(v+1);
    }
    return (<div>
   <h3> key = {v}</h3>
  <button onClick={ugmt}> click</button>
    </div>);
} 