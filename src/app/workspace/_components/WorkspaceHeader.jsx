import { UserButton, useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { redirect } from "next/navigation";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { api } from "../../../../convex/_generated/api";
import { useNotes } from "@/lib/context";
import {
  HomeIcon,
  GridIcon,
  MenuIcon,
  XIcon,
  SaveIcon,
  LogOutIcon,
  Loader2Icon,
} from "lucide-react";
import Link from "next/link";

function WorkspaceHeader({ fileName, fileId }) {
  const { notes } = useNotes();
  const { user } = useUser();
  const saveNotes = useMutation(api.notes.AddNotes);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    await saveNotes({
      fileId: fileId,
      notes: notes,
      createdBy: user?.primaryEmailAddress?.emailAddress,
    });
    setLoading(false);
    showToast("File saved successfully!");
  };

  const showToast = (message, type = "success") => {
    const toast = document.createElement("div");

    toast.className = `
      fixed top-20 right-4 
      transform translate-x-0
      flex items-center gap-3
      min-w-[300px] max-w-[90vw]
      px-4 py-3 rounded-lg
      ${type === "success" ? "bg-emerald-500/95 text-black" : "bg-red-500/95 text-black"} 
      shadow-lg z-50
      transition-all duration-300 ease-out
    `;

    toast.innerHTML = `
      <div class="flex-shrink-0">
        ${
          type === "success"
            ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>'
            : '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>'
        }
      </div>
      <p class="flex-1 text-sm font-medium">${message}</p>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && menuOpen) {
        // Changed to 1024px (lg breakpoint)
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [menuOpen]);

  return (
    <div className="h-16 px-4 flex items-center justify-between  text-black border-b border-gray-700 relative">
      {/* Logo - Only visible on lg screens */}
      <div className="w-[160px] hidden sm:flex items-center">
        {" "}
        {/* Changed from lg:flex to sm:flex */}
        <Link href={"/dashboard"} className="flex items-center">
          <div className="flex items-center gap-2">
            {" "}
            {/* Reduced gap from 3 to 2 */}
            <Image src="/logo.svg" className="h-8 sm:h-8 " width={40} height={40} alt="LearnX-AI Logo" />
            <span className="text-2xl sm:text-xl font-semibold truncate text-black">
              LearnX-AI
            </span>
          </div>
        </Link>
      </div>

      {/* File Name */}
      <div className="flex-1 max-w-md mx-4">
        <div className="px-3 py-1.5 border border-gray-600 rounded-lg  shadow-sm">
          <h1 className="text-lg text-center font-semibold text-black truncate">
            {fileName || "Untitled Document"}
          </h1>
        </div>
      </div>

      {/* Actions Group */}
      <div className="flex items-center space-x-3">
        <button
          onClick={handleSave}
          className="btn flex items-center space-x-2 rounded-lg px-3 py-1.5"
        >
          <SaveIcon className="w-4 h-4" />
          <span className="text-sm">Save</span>
          {loading && (
            <Loader2Icon className="w-4 h-4 text-black animate-spin" />
          )}
        </button>

        {/* Hamburger Menu - Visible below lg screens */}
        <button className="lg:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? (
            <XIcon className="w-6 h-6 text-black" />
          ) : (
            <MenuIcon className="w-6 h-6 text-black" />
          )}
        </button>

        {/* Dropdown Menu */}
        {menuOpen && (
          <div className="absolute right-4 top-16  rounded-lg shadow-md p-2 z-50 bg-white">
            <Link href="/dashboard">
              <button className="btn bg-white mb-2">
                <div className="rounded-lg  px-3 py-1.5 transition  flex items-center space-x-2">
                  <GridIcon className="w-4 h-4 " />
                  <span className="text-sm ">Dashboard</span>
                </div>
              </button>
            </Link>

            

            <div className="block lg:hidden">
              <button
                onClick={() => redirect("/logout")}
                className="group rounded-lg btn block w-full text-left"
              >
                <div className="rounded-lg  px-3 py-1.5 transition  flex items-center space-x-2">
                  <LogOutIcon className="w-4 h-4" />
                  <span className="text-sm ">Sign out</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Desktop Navigation - Only visible on lg screens */}
        <div className="hidden lg:flex items-center space-x-3">
          <Link href="/dashboard">
            <button className="group rounded-lg btn p-[2px]">
              <div className="rounded-lg px-3 py-1 transition  flex items-center space-x-2">
                <GridIcon className="w-4 h-4 " />
                <span className="text-sm ">Dashboard</span>
              </div>
            </button>
          </Link>

          

          <div className="hidden lg:block">
            <button
              onClick={() => redirect("/logout")}
              className="group rounded-lg btn p-[2px]"
            >
              <div className="rounded-lg  px-3 py-1 transition  flex items-center space-x-2">
                <LogOutIcon className="w-4 h-4 " />
                <span className="text-sm ">Sign out</span>
              </div>
            </button>
          </div>
        </div>

        {/* User Button */}
        <UserButton afterSignOutUrl="/logout" />
      </div>
    </div>
  );
}

export default WorkspaceHeader;
