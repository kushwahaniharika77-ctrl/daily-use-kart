
import { useEffect, useState } from "react";
import {
  Settings,
  Globe,
  Mail,
  Phone,
  Wrench,
  Save,
  RefreshCw,
  Loader2,
  CheckCircle,
  AlertCircle,
  IndianRupee,
} from "lucide-react";

import api from "../../api/api";

const AdminSettings = () => {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch Settings
  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get("/settings");

      const settingsData = response.data.data || [];
      const settingsObject = {};

      settingsData.forEach((item) => {
        settingsObject[item.setting_key] =
          item.setting_value ?? "";
      });

      setSettings(settingsObject);
    } catch (err) {
      console.error("Fetch Settings Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load settings"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial Settings Fetch
  useEffect(() => {
    let ignore = false;

    const loadSettings = async () => {
      try {
        const response = await api.get("/settings");

        if (ignore) return;

        const settingsData = response.data.data || [];
        const settingsObject = {};

        settingsData.forEach((item) => {
          settingsObject[item.setting_key] =
            item.setting_value ?? "";
        });

        setSettings(settingsObject);
      } catch (err) {
        if (!ignore) {
          console.error("Fetch Settings Error:", err);

          setError(
            err.response?.data?.message ||
              "Failed to load settings"
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      ignore = true;
    };
  }, []);

  // Handle Input Changes
  const handleChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));

    setSuccess("");
    setError("");
  };

  // Save Settings
  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const settingKeys = [
        "site_name",
        "support_email",
        "support_phone",
        "maintenance_mode",
        "currency",
      ];

      await Promise.all(
        settingKeys.map((key) =>
          api.patch(`/settings/${key}`, {
            setting_value: String(settings[key] ?? ""),
          })
        )
      );

      setSuccess("Settings updated successfully!");
    } catch (err) {
      console.error("Update Settings Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update settings"
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-87.5 items-center justify-center">
        <Loader2
          className="animate-spin text-[#164b3b]"
          size={35}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#164b3b]">
            <Settings size={22} />
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Admin Platform Settings
            </h1>

            <p className="text-xs text-slate-500">
              Configure global platform preferences
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Banner */}
      <div className="space-y-2 rounded-2xl bg-linear-to-r from-[#164b3b] to-[#23765a] p-6 text-white shadow-sm">
        <h3 className="text-lg font-bold">
          System Configuration
        </h3>

        <p className="text-sm text-emerald-100">
          Manage your DailyUseKart platform settings and preferences.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* General Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">
            General Settings
          </h2>

          <p className="text-sm text-slate-500">
            Manage your website information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          {/* Site Name */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Globe size={17} className="text-[#164b3b]" />
              Site Name
            </label>

            <input
              type="text"
              value={settings.site_name ?? ""}
              onChange={(e) =>
                handleChange("site_name", e.target.value)
              }
              placeholder="Enter website name"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#164b3b] focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {/* Support Email */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Mail size={17} className="text-[#164b3b]" />
              Support Email
            </label>

            <input
              type="email"
              value={settings.support_email ?? ""}
              onChange={(e) =>
                handleChange("support_email", e.target.value)
              }
              placeholder="Enter support email"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#164b3b] focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {/* Support Phone */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Phone size={17} className="text-[#164b3b]" />
              Support Phone
            </label>

            <input
              type="tel"
              value={settings.support_phone ?? ""}
              onChange={(e) =>
                handleChange("support_phone", e.target.value)
              }
              placeholder="Enter support phone"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#164b3b] focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {/* Currency */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <IndianRupee size={17} className="text-[#164b3b]" />
              Currency
            </label>

            <select
              value={settings.currency ?? "INR"}
              onChange={(e) =>
                handleChange("currency", e.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#164b3b] focus:ring-2 focus:ring-emerald-100"
            >
              <option value="INR">
                INR - Indian Rupee (₹)
              </option>
              <option value="USD">
                USD - US Dollar ($)
              </option>
              <option value="EUR">
                EUR - Euro (€)
              </option>
            </select>
          </div>

        </div>
      </div>

      {/* Maintenance Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Wrench size={21} />
            </span>

            <div>
              <h2 className="font-bold text-slate-800">
                Maintenance Mode
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enable maintenance mode for your platform.
              </p>

              <p className="mt-2 text-xs font-semibold text-slate-600">
                Status:{" "}
                {String(settings.maintenance_mode) === "true"
                  ? "Enabled"
                  : "Disabled"}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={
              String(settings.maintenance_mode) === "true"
            }
            onClick={() =>
              handleChange(
                "maintenance_mode",
                String(settings.maintenance_mode) === "true"
                  ? "false"
                  : "true"
              )
            }
            className={`relative h-7 w-12 rounded-full transition ${
              String(settings.maintenance_mode) === "true"
                ? "bg-[#164b3b]"
                : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                String(settings.maintenance_mode) === "true"
                  ? "left-6"
                  : "left-1"
              }`}
            />
          </button>

        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164b3b] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#23765a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {saving ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={18} />
              Save Settings
            </>
          )}
        </button>
      </div>

    </div>
  );
};

export default AdminSettings;
