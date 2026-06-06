"use client";

import { useEffect, useState } from "react";

export default function DashboardGreeting({ name }: { name?: string | null }) {
    const [greeting, setGreeting] = useState("Good Morning");

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 18) setGreeting("Good Afternoon");
        else setGreeting("Good Evening");
    }, []);

    const firstName = name?.split(" ")[0] || "User";

    return (
        <h1 className="text-3xl font-bold text-black dark:text-white mb-2">
            {greeting}, {firstName}!
        </h1>
    );
}
