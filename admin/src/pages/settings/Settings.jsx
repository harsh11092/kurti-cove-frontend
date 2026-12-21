
import { useNavigate } from "react-router-dom";
import {
  UserCircle,
  LockKeyhole,
  Store,
  Bell,
  Settings as SettingsIcon,
  ChevronRight,
} from "lucide-react";

const settingsOptions = [
  {
    title: "Profile Settings",
    description: "Manage your name, email, phone and profile photo.",
    icon: UserCircle,
    path: "/profile",
  },
  {
    title: "Security Settings",
    description: "Change your password and manage account security.",
    icon: LockKeyhole,
    path: "/settings/security",
  },
  {
    title: "Store Settings",
    description: "Manage your store information and business details.",
    icon: Store,
    path: "/settings/store",
  },
  {
    title: "Notification Settings",
    description: "Control your email and dashboard notifications.",
    icon: Bell,
    path: "/settings/notifications",
  },
];

export default function Settings() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F8F3] p-4 md:p-6">

      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF1E5] text-[#1D4933]">
            <SettingsIcon size={24} />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-[#1D4933]">
              Settings
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your admin dashboard and account preferences.
            </p>
          </div>
        </div>
      </div>

      {/* Settings Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {settingsOptions.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => navigate(item.path)}
              className="group flex w-full items-center gap-4 rounded-2xl border border-[#E5EBDD] bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#A8C78A] hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF1E5] text-[#1D4933] transition group-hover:bg-[#1D4933] group-hover:text-white">
                <Icon size={25} />
              </div>

              <div className="flex-1">
                <h2 className="font-semibold text-[#1D4933]">
                  {item.title}
                </h2>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                  {item.description}
                </p>
              </div>

              <ChevronRight
                size={20}
                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#1D4933]"
              />
            </button>
          );
        })}

      </div>
    </div>
  );
}
