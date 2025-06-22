"use client";
import React from "react";

function WorkspaceLayout({ children }) {
  return (
    <div className=" dark: min-h-screen w-full flex flex-col">
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}

export default WorkspaceLayout;
