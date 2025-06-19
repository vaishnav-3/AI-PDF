import React, { useState } from "react";
import Image from "next/image";
import { Layout, Shield, SidebarClose } from "lucide-react";
import UploadPdf from "./UploadPdf";
import { useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home } from "lucide-react";

function SideBar({ onClose }) {
  const { user } = useUser();
  const path = usePathname();

  return (
    <div className="shadow-xl h-screen text-white relative flex flex-col ">
      {/* Close button - visible only on mobile */}
      <button
        onClick={onClose}
        className="md:hidden absolute top-3 right-2 rounded-full hover:bg-gray-400/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-700"
      >
        {/* <X className="h-5 w-5" /> */}
        <SidebarClose className="h-6 w-6 text-black" />
      </button>

      <div className="px-6 mt-6">
        <Link className="flex items-center gap-3 " href="#">
          <Image alt="Logo here"src={'/logo.svg'} width={40} height={20}/>
          <span className="font-bold text-2xl text-black">LearnX-AI</span>
        </Link>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-4 py-6 space-y-6">
        {/* Upload Section */}
        <div className={`transition-opacity duration-200`}>
          <div>
            <UploadPdf />
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          <Link href="/dashboard">
            <div
              className={`flex items-center mb-2 gap-3 px-4 py-4 rounded-xl transition-all duration-200 group ${
                path === "/dashboard" ? "bg-gray-300 shadow-md" : "hover:/60"
              }`}
            >
              <Layout className="text-black" />
              <span className="font-medium text-black">Workspace</span>
            </div>
          </Link>
          <Link href="https://learnxai-three.vercel.app/dashboard">
            <div
              className={`flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-200 group ${
                path === "https://learnxai-three.vercel.app/dashboard"
                  ? "bg-gray-400/90 shadow-md"
                  : "hover:/60"
              }`}
            >
              <Home className="h-6 w-6 text-black" />
              <span className="font-medium text-black">Home</span>
            </div>
          </Link>
        </nav>
      </div>
    </div>
  );
}

export default SideBar;
