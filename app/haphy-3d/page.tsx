"use client";
import dynamic from "next/dynamic";
import { RoomLoading } from "./entry-ui";
const Preview = dynamic(() => import("./preview"), {ssr:false,loading:RoomLoading});
export default function Haphy3dPage(){return <Preview/>;}
