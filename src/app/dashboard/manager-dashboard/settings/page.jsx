"use client";

import { GetUser } from "@/components/action/action";
import { useEffect, useState } from "react";
import Image from "next/image";

// ⚠️ userId ekhane tomar auth system theke astese bole ধরে নিলাম
// (e.g. next-auth session, firebase auth, jwt decode, ইত্যাদি)
// আপাতত demo hisebe ekta hook use korlam, tumi tomar actual auth hook diye replace kore nio

export default function ManagerSettingsPage() {
  const user = GetUser();
  const userId = user?.user?.id;

  const [messData, setMessData] = useState(() => {
    if (typeof window !== "undefined" && userId) {
      const cached = sessionStorage.getItem(`manager_settings_${userId}`);
      if (cached) {
        try { return JSON.parse(cached); } catch (e) {}
      }
    }
    return null;
  });
  const [mealSettings, setMealSettings] = useState(() => {
    if (typeof window !== "undefined" && userId) {
      const cached = sessionStorage.getItem(`manager_settings_${userId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          return parsed.mealSettings || {};
        } catch (e) {}
      }
    }
    return {};
  });

  const [loading, setLoading] = useState(() => !messData);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch manager settings on load
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let hasCached = false;

    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem(`manager_settings_${userId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          hasCached = true;
          Promise.resolve().then(() => {
            if (!cancelled) {
              setMessData(parsed);
              setMealSettings(parsed.mealSettings || {});
              setLoading(false);
            }
          });
        } catch (e) {}
      }
    }

    if (!hasCached) {
      Promise.resolve().then(() => {
        if (!cancelled) setLoading(true);
      });
    }

    const fetchSettings = async () => {
      setError("");
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/manager/settings/${userId}`,
        );
        const data = await res.json();

        if (!data.success) {
          throw new Error(data.message || "Failed to load settings");
        }

        if (!cancelled) {
          setMessData(data);
          setMealSettings(data.mealSettings || {});
          if (typeof window !== "undefined") {
            sessionStorage.setItem(`manager_settings_${userId}`, JSON.stringify(data));
          }
        }
      } catch (err) {
        if (!cancelled && !hasCached) setError(err.message || "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSettings();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleFieldChange = (key, value) => {
    setMealSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");

    try {
      console.log(userId, messData?.messId);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/manager/settings/${userId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messId: messData?.messId, // note: GET response doesn't return messId currently,
            // see note below the component about adding it to the backend
            mealSettings,
          }),
        },
      );

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to update settings");
      }

      if (typeof window !== "undefined") {
        const updatedMessData = { ...messData, mealSettings };
        setMessData(updatedMessData);
        sessionStorage.setItem(`manager_settings_${userId}`, JSON.stringify(updatedMessData));
        sessionStorage.setItem("cached_meal_settings", JSON.stringify(mealSettings));
        sessionStorage.setItem("cached_rice_enabled", String(mealSettings.enableRiceManagement === true));
        sessionStorage.removeItem("cached_today_meals");
      }

      setSuccessMsg("Meal settings updated successfully ✅");
    } catch (err) {
      setError(err.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-400 border-t-transparent" />
      </div>
    );
  }

  if (error && !messData) {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 ">
      {/* Header / Mess Info Card */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-gray-200 bg-orange-100 shadow-sm">
        <div className="relative h-44 w-full bg-gray-100">
          {messData?.image ? (
            <Image
              src={messData.image}
              alt={messData.messName || "Mess Image"}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              No image uploaded
            </div>
          )}
        </div>
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {messData?.messName}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Location: {messData?.messLocation || "Location not set"}
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Created{" "}
            {messData?.createdAt
              ? new Date(messData.createdAt).toLocaleDateString()
              : "—"}
          </p>
        </div>
      </div>

      {/* Meal Settings Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {/* Features & Rice Management Configuration */}
        <div className="mb-6 p-4 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50">
          <h3 className="text-base font-semibold text-gray-800 dark:text-slate-200 mb-3 flex items-center gap-2">
            <span>Features & Modules</span>
          </h3>
          <div className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-slate-700">
            <div>
              <p className="font-medium text-sm text-gray-800 dark:text-slate-200">Rice Management</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">Enable optional rice stock and meal consumption tracking</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={mealSettings.enableRiceManagement === true}
                onChange={(e) => handleFieldChange("enableRiceManagement", e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
            </label>
          </div>

          {mealSettings.enableRiceManagement && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Rice Per Meal (Units)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={mealSettings.ricePerMeal !== undefined ? mealSettings.ricePerMeal : 1}
                  onChange={(e) => handleFieldChange("ricePerMeal", parseFloat(e.target.value) || 1)}
                  className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-slate-200 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-slate-300 mb-1">
                  Rice Unit Name (e.g. Unit / Bowl / বাটি)
                </label>
                <input
                  type="text"
                  value={mealSettings.riceUnitName || "Unit"}
                  onChange={(e) => handleFieldChange("riceUnitName", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-slate-200 outline-none focus:border-orange-500"
                  placeholder="Unit / বাটি / Bati / Bowl"
                />
              </div>
            </div>
          )}
        </div>

        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-slate-200">
          Meal Settings
        </h2>

        {Object.keys(mealSettings).length === 0 ? (
          <p className="text-sm text-gray-400">No meal settings found yet.</p>
        ) : (
          Object.entries(mealSettings)
            .filter(([key]) => !["enableRiceManagement", "ricePerMeal", "riceUnitName"].includes(key))
            .map(([key, value]) => {
            const isTime =
              key.toLowerCase().includes("time") ||
              key.toLowerCase().includes("deadline");

           
            const hourVal =
              typeof value === "string"
                ? parseInt(value.split(":")[0])
                : value || 0;
            const hour =
              hourVal > 12 ? hourVal - 12 : hourVal === 0 ? 12 : hourVal;
            const period = hourVal >= 12 ? "PM" : "AM";

            return (
              <div key={key} className="flex flex-col gap-1 mb-4">
                <label className="text-sm font-medium capitalize text-gray-700 dark:text-slate-300">
                  {key.replace(/([A-Z])/g, " $1")}
                </label>

                {isTime ? (
                  <div className="flex gap-2">
                    <select
                      className="w-1/2 p-2 border rounded-lg"
                      value={hour}
                      onChange={(e) => {
                        const newHour = parseInt(e.target.value);
                        const isPm = period === "PM";
                        let finalHour = isPm
                          ? newHour === 12
                            ? 12
                            : newHour + 12
                          : newHour === 12
                            ? 0
                            : newHour;
                        handleFieldChange(
                          key,
                          `${String(finalHour).padStart(2, "0")}:00`,
                        );
                      }}
                    >
                      {[...Array(12).keys()].map((i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}
                        </option>
                      ))}
                    </select>

                    <select
                      className="w-1/2 p-2 border rounded-lg"
                      value={period}
                      onChange={(e) => {
                        const newPeriod = e.target.value;
                        const isPm = newPeriod === "PM";
                        let finalHour = isPm
                          ? hour === 12
                            ? 12
                            : hour + 12
                          : hour === 12
                            ? 0
                            : hour;
                        handleFieldChange(
                          key,
                          `${String(finalHour).padStart(2, "0")}:00`,
                        );
                      }}
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                ) : (
                  <input
                    type="number"
                    value={value}
                    min="0"
                    max="10"
                    step="0.5"
                    onChange={(e) =>
                      handleFieldChange(key, Number(e.target.value))
                    }
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 outline-none"
                  />
                )}
              </div>
            );
          })
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {successMsg && (
          <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-600">
            {successMsg}
          </p>
        )}
        <div className="flex justify-end">

        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full  rounded-lg bg-[#ff6900] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto hover:cursor-pointer"
          >
          {saving ? "Saving..." : "Save Changes"}
        </button>
            </div>
      </form>
    </div>
  );
}
