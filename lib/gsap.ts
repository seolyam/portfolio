import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);
gsap.ticker.lagSmoothing(0);

export { gsap, useGSAP };
