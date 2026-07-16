import React, { useContext } from "react";
import { AppContext } from "../../context/AppContext";
import PageHeader from "../../ui/PageHeader";

export const Dashboard = () => {
  const { currentUser } = useContext(AppContext);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Instructor Dashboard"
        description={`Welcome back, ${currentUser?.name || "Instructor"}.`}
      />

      <div className="glass-panel p-8 text-center border border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
          Your Studio is Ready
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Navigate using the sidebar to create new courses, manage your existing syllabus, and oversee student learning materials. Analytics and sales tracking will be added later.
        </p>
      </div>
    </div>
  );
};
export default Dashboard;
