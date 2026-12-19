
import { useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  UserCircle,
  Settings,
  LogOut,
} from "lucide-react";

export default function Header() {
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-[88px] w-full overflow-visible border-b border-[#E8E5D7] bg-[#F5F3E8]">
      <div className="relative flex h-full items-center justify-between gap-4 px-5 md:px-8">

        {/* Decorative Botanical Leaves */}
        <div className="pointer-events-none absolute right-[150px] top-[-45px] hidden h-[145px] w-[260px] opacity-70 lg:block">
          <svg viewBox="0 0 260 145" fill="none" className="h-full w-full">
            <path
              d="M125 130 C130 90 155 45 215 5"
              stroke="#789C68"
              strokeWidth="2"
            />
            <path
              d="M153 85 C115 76 103 49 105 23 C137 28 158 48 153 85Z"
              fill="#A8BF83"
            />
            <path
              d="M171 64 C158 30 174 8 198 0 C207 28 196 51 171 64Z"
              fill="#789C68"
            />
            <path
              d="M191 39 C202 12 225 5 247 14 C238 38 218 49 191 39Z"
              fill="#9BB879"
            />
            <path
              d="M130 107 C97 105 78 85 77 61 C108 64 128 81 130 107Z"
              fill="#C1D19B"
            />
            <path
              d="M153 85 L105 23 M171 64 L198 0 M191 39 L247 14 M130 107 L77 61"
              stroke="#789C68"
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Search */}
        <div className="relative z-10 w-full max-w-[440px]">
          <Search
            size={22}
            strokeWidth={1.8}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-[#455447]"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search anything... (Ctrl + K)"
            className="h-[51px] w-full rounded-full border border-[#E9E6D9] bg-[#FFFEF8] pl-[66px] pr-5 text-[15px] text-[#263B2D] outline-none placeholder:text-[#85877F] focus:border-[#789B70] focus:ring-2 focus:ring-[#789B70]/20"
          />
        </div>

        {/* Right Section */}
        <div className="relative z-10 flex shrink-0 items-center gap-4 md:gap-7">

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfile(false);
              }}
              aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#1D4933] transition hover:bg-[#E9EBDD]"
            >
              <Bell size={27} strokeWidth={1.9} />

              <span className="absolute right-0 top-0 flex h-[21px] w-[21px] items-center justify-center rounded-full border-2 border-[#F5F3E8] bg-[#D95E4D] text-[11px] font-bold text-white">
                3
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-14 z-50 w-[270px] rounded-xl border border-[#E7E3D5] bg-[#FFFEF8] p-4 shadow-xl">
                <h3 className="mb-3 font-semibold text-[#1D4933]">
                  Notifications
                </h3>
                <div className="space-y-3 text-sm text-[#526052]">
                  <p className="border-b border-[#EAE7DC] pb-2">
                    New order received
                  </p>
                  <p className="border-b border-[#EAE7DC] pb-2">
                    New product added
                  </p>
                  <p>New customer registered</p>
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-[34px] w-px bg-[#BFC4B4]" />

          {/* Admin Profile */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition hover:bg-[#E9EBDD] md:gap-3"
            >
              <div className="flex h-[47px] w-[47px] items-center justify-center overflow-hidden rounded-full border-[2px] border-[#D5DEC8] bg-[#DCE8D2]">
                <UserCircle
                  size={39}
                  strokeWidth={1.4}
                  className="text-[#315A40]"
                />
              </div>

              <span className="hidden text-[16px] font-semibold text-[#1D3828] sm:block">
                Admin
              </span>

              <ChevronDown
                size={18}
                className="text-[#1D3828]"
              />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 z-50 w-[190px] rounded-xl border border-[#E7E3D5] bg-[#FFFEF8] p-2 shadow-xl">
                <p className="px-3 py-2 text-xs text-[#92958A]">
                  Account
                </p>

                <button
                  onClick={() => window.location.href = "/profile"}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-[#263B2D] hover:bg-[#E9EBDD]"
                >
                  <UserCircle size={18} />
                  My Profile
                </button>

                <button
                  onClick={() => window.location.href = "/settings"}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-[#263B2D] hover:bg-[#E9EBDD]"
                >
                  <Settings size={18} />
                  Settings
                </button>

                <div className="my-1 border-t border-[#E7E3D5]" />

                <button
                  onClick={() => alert("Logout integration coming soon")}
                  className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
