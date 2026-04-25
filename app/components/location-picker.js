"use client";

import dynamic from "next/dynamic";

const LocationPickerMap = dynamic(() => import("./location-picker-map"), {
  ssr: false,
  loading: () => (
    <div className="rounded-xl border border-white/10 bg-gray-800/80 px-4 py-6 text-sm text-gray-300">
      Loading interactive map...
    </div>
  ),
});

export default LocationPickerMap;
