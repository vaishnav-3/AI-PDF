import React from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { Home, Smile, Menu, SidebarOpen } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

function Header({ onMenuClick }) {
  const { user } = useUser();

  const toTitleCase = (str) => {
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  };

  return (
    <div className="sticky top-0  ">
      <div className="flex items-center justify-between px-4 md:px-6 h-16">
        {/* Left Section: Menu Button & Greeting */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 rounded-lg hover:bg-gray-400/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-700"
          >
            {/* <Menu className="h-5 w-5 text-black" /> */}
            <SidebarOpen className="h-6 w-6 text-black" />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8">
              {/* <Smile className="text-black h-7 w-7" /> */}
              
            </div>
            
          </div>
        </div>

        {/* Right Section: Navigation & Actions */}
        <div className="flex items-center gap-4">
          <Link href="https://learnxai-three.vercel.app/dashboard">
            <button className="p-2 rounded-lg  hover:bg-gray-400/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-700">
              <Home className="h-6 w-6" />
            </button>
          </Link>

          <div className="relative rounded-lg px-4 py-2 mt-1 transition-colors ">
            <UserButton/>
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default Header;
