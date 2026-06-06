"use client";

import React, { useEffect, useState, useRef } from "react";

interface InteractiveEyesProps {
    isTypingPassword?: boolean;
    isPasswordVisible?: boolean;
}

export const InteractiveEyes: React.FC<InteractiveEyesProps> = ({
    isTypingPassword = false,
    isPasswordVisible = false,
}) => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const leftEyeRef = useRef<HTMLDivElement>(null);
    const rightEyeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    const getPupilStyle = (eyeRef: React.RefObject<HTMLDivElement | null>) => {
        if (!eyeRef.current) return {};

        if (isTypingPassword && !isPasswordVisible) {
            // Look "to the other side" or away
            return {
                transform: "translate(18px, -8px)",
            };
        }

        const rect = eyeRef.current.getBoundingClientRect();
        const eyeCenterX = rect.left + rect.width / 2;
        const eyeCenterY = rect.top + rect.height / 2;

        const angle = Math.atan2(mousePos.y - eyeCenterY, mousePos.x - eyeCenterX);
        const distance = Math.min(
            rect.width / 4,
            Math.sqrt(
                Math.pow(mousePos.x - eyeCenterX, 2) + Math.pow(mousePos.y - eyeCenterY, 2)
            ) / 10
        );

        const translateX = Math.cos(angle) * distance;
        const translateY = Math.sin(angle) * distance;

        return {
            transform: `translate(${translateX}px, ${translateY}px)`,
        };
    };

    return (
        <div className="flex justify-center gap-6 mb-4">
            <div
                ref={leftEyeRef}
                className="relative w-16 h-16 bg-white rounded-full border-4 border-zinc-200 dark:border-zinc-700 flex items-center justify-center overflow-hidden shadow-inner"
            >
                <div
                    className={`absolute w-full h-full bg-zinc-100 dark:bg-zinc-800 transition-all duration-300 ease-in-out ${isPasswordVisible ? "top-0" : "-top-full"
                        }`}
                    style={{ zIndex: 10 }}
                />
                <div
                    className="w-6 h-6 bg-zinc-900 dark:bg-zinc-100 rounded-full transition-transform duration-150 ease-out"
                    style={getPupilStyle(leftEyeRef)}
                />
            </div>
            <div
                ref={rightEyeRef}
                className="relative w-16 h-16 bg-white rounded-full border-4 border-zinc-200 dark:border-zinc-700 flex items-center justify-center overflow-hidden shadow-inner"
            >
                <div
                    className={`absolute w-full h-full bg-zinc-100 dark:bg-zinc-800 transition-all duration-300 ease-in-out ${isPasswordVisible ? "top-0" : "-top-full"
                        }`}
                    style={{ zIndex: 10 }}
                />
                <div
                    className="w-6 h-6 bg-zinc-900 dark:bg-zinc-100 rounded-full transition-transform duration-150 ease-out"
                    style={getPupilStyle(rightEyeRef)}
                />
            </div>
        </div>
    );
};
