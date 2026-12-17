import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Services from "@/components/Services";
import Reading from "@/components/Reading";
import AmblyoPlay from "@/components/AmblyoPlay";
import Specialist from "@/components/Specialist";
import Place from "@/components/Place";
import Pricing from "@/components/Pricing";
import Reviews from "@/components/Reviews";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Services />
      <Reading />
      <AmblyoPlay />
      <Specialist />
      <Place />
      <Pricing />
      <Reviews />
    </>
  );
}
