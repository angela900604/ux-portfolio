import type {Metadata} from "next";
import PortfolioBook from "./PortfolioBook";
export const metadata:Metadata={title:"My Work — Angela Yang",description:"Product and brand design portfolio by Angela Yang."};
export default function HomePage(){return <PortfolioBook/>;}
