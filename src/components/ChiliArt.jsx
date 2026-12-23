import React from 'react';
import Box from '@mui/material/Box';

/**
 * Hand-crafted curved chili pepper mark used for the header emblem,
 * results header, and footer sign-off.
 */
export function ChiliPepperMark({ size = 24, color = 'currentColor', stemColor = '#4C9360', sx }) {
    return (
        <Box
            component="svg"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            sx={{
                width: size,
                height: size,
                display: 'block',
                flexShrink: 0,
                ...sx,
            }}
        >
            {/* Leafy stem */}
            <path
                d="M17.5 10.5C17.8 7.5 19.6 5.2 22.8 4.2"
                stroke={stemColor}
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            {/* Calyx cap */}
            <path
                d="M13.5 12.2C15.2 9.8 19.5 9.2 21.8 11.4C20.4 13.6 15.8 14 13.5 12.2Z"
                fill={stemColor}
            />
            {/* Curved chili pod */}
            <path
                d="M14.2 12.4C17.2 11.6 21.2 11.4 22.2 13.4C23.8 16.8 22.6 23.6 16.8 28.4C12.8 31.7 7.6 32.8 5.2 31.6C4.4 31.2 4.6 30 5.6 29.5C9.2 27.6 11.2 23.8 11.6 18.8C11.9 15.6 12.4 12.9 14.2 12.4Z"
                fill={color}
            />
            {/* Warm glossy highlight */}
            <path
                d="M18.6 15.6C19.2 18.6 17.8 23.2 14.4 26.2"
                stroke="rgba(255, 255, 255, 0.5)"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </Box>
    );
}

/**
 * Playful illustrated chili pepper centerpiece for the empty / active dropzone.
 */
export function ChiliDropIllustration({ active = false }) {
    return (
        <Box
            component="svg"
            viewBox="0 0 112 96"
            fill="none"
            aria-hidden="true"
            sx={{
                width: 96,
                height: 82,
                display: 'block',
                overflow: 'visible',
                transform: active ? 'rotate(-8deg) scale(1.08)' : 'rotate(0deg)',
                transition: 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
        >
            {/* Soft botanical halo */}
            <circle
                cx="56"
                cy="49"
                r="38"
                fill={active ? 'rgba(46, 111, 64, 0.12)' : 'rgba(198, 40, 40, 0.08)'}
                stroke={active ? 'rgba(46, 111, 64, 0.22)' : 'rgba(198, 40, 40, 0.14)'}
                strokeWidth="1.5"
                strokeDasharray="4 4"
            />

            {/* Small floating spice dots / sparkles */}
            <circle cx="20" cy="24" r="3" fill={active ? '#4C9360' : '#E08E26'} opacity="0.7" />
            <circle cx="92" cy="28" r="2.5" fill={active ? '#2E6F40' : '#C62828'} opacity="0.6" />
            <circle cx="88" cy="70" r="3" fill="#E08E26" opacity="0.55" />
            <path
                d="M22 66L24 70L28 72L24 74L22 78L20 74L16 72L20 70L22 66Z"
                fill={active ? '#2E6F40' : '#D97706'}
                opacity="0.45"
            />

            {/* Background botanical leaf sprig */}
            <path
                d="M62 28C70 16 83 16 88 22C80 30 69 32 62 28Z"
                fill="#4C9360"
                opacity="0.32"
            />
            <path
                d="M64 27C71 23 78 21 84 22"
                stroke="#2E6F40"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.5"
            />

            {/* Main stem */}
            <path
                d="M55 24C56.2 16.5 60.5 11.2 67.5 9.5"
                stroke="#2E6F40"
                strokeWidth="4.2"
                strokeLinecap="round"
            />

            {/* Calyx cap */}
            <path
                d="M44 27C47.5 21 59.5 19.5 65.5 25.5C61.8 31.2 49.5 32.5 44 27Z"
                fill="#2E6F40"
            />
            <path
                d="M49 27.5C52 24.5 58 24.5 60.5 27"
                stroke="#4C9360"
                strokeWidth="1.6"
                strokeLinecap="round"
            />

            {/* Glossy plump chili pod */}
            <path
                d="M45 27.5C52.5 25.2 62.5 25 65.8 30.2C70.5 38.2 69 57.5 54.5 70.5C44.8 79.2 31.8 81.8 25.8 78.6C23.8 77.5 24.2 74.2 26.8 72.8C35.8 68 41.2 58.2 42 44.8C42.5 36.2 42.2 28.4 45 27.5Z"
                fill={active ? '#2E6F40' : '#C62828'}
            />

            {/* Deep shading along bottom inner curve */}
            <path
                d="M42.5 47C41.8 59.5 36 68.5 26.8 72.8C24.2 74.2 23.8 77.5 25.8 78.6C31.8 81.8 44.8 79.2 54.5 70.5C46 73.8 37.8 74.2 34.5 70.5C38.5 66 42.5 56.5 42.5 47Z"
                fill={active ? '#1F4E2C' : '#9E1B1B'}
                opacity="0.55"
            />

            {/* Curved highlight */}
            <path
                d="M58.5 35.5C60.2 44 56.8 56 48.2 63.8"
                stroke="rgba(255, 250, 240, 0.58)"
                strokeWidth="3.8"
                strokeLinecap="round"
            />
            <circle cx="57" cy="30.5" r="2" fill="rgba(255, 250, 240, 0.45)" />

            {/* Subtle friendly face expression */}
            <circle cx="50" cy="44" r="2.1" fill="#231815" opacity="0.72" />
            <circle cx="57.5" cy="44" r="2.1" fill="#231815" opacity="0.72" />
            <path
                d={active ? 'M50.5 50.2C52.5 53 56.2 52.8 58 49.8' : 'M51 50C53 51.8 55.6 51.6 57.2 49.8'}
                stroke="#231815"
                strokeWidth="1.7"
                strokeLinecap="round"
                opacity="0.72"
            />
            {/* Tiny rosy cheeks */}
            <circle cx="46.2" cy="47.2" r="2" fill="#FFFFFF" opacity="0.28" />
            <circle cx="60.8" cy="47.2" r="2" fill="#FFFFFF" opacity="0.28" />
        </Box>
    );
}

/**
 * Delicate horizontal divider with a small chili & leaf sprig centered in the line.
 */
export function BotanicalDivider({ sx }) {
    return (
        <Box
            aria-hidden="true"
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                opacity: 0.78,
                ...sx,
            }}
        >
            <Box
                sx={{
                    flexGrow: 1,
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent, #D8C9BC 70%)',
                }}
            />
            <Box
                component="svg"
                viewBox="0 0 64 20"
                fill="none"
                sx={{ width: 52, height: 16, flexShrink: 0 }}
            >
                <path
                    d="M8 11C15 11 21 9.5 28 10"
                    stroke="#8B9E82"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                />
                <path
                    d="M17 10.2C14.5 6.8 11.2 6.8 9.2 8.2C11.8 10.4 14.8 11 17 10.2Z"
                    fill="#4C9360"
                    opacity="0.75"
                />
                <path
                    d="M56 11C49 11 43 9.5 36 10"
                    stroke="#8B9E82"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                />
                <path
                    d="M47 10.2C49.5 6.8 52.8 6.8 54.8 8.2C52.2 10.4 49.2 11 47 10.2Z"
                    fill="#4C9360"
                    opacity="0.75"
                />
                <path
                    d="M27.5 11.5C30.2 8.2 36.2 7.5 37 10.2C37.6 12.6 33.4 15.8 29 15.8C26.5 15.8 25.5 14 27.5 11.5Z"
                    fill="#C62828"
                    opacity="0.88"
                />
                <path
                    d="M27 11.5L25 8.5"
                    stroke="#2E6F40"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </Box>
            <Box
                sx={{
                    flexGrow: 1,
                    height: '1px',
                    background: 'linear-gradient(270deg, transparent, #D8C9BC 70%)',
                }}
            />
        </Box>
    );
}

/**
 * Subtle hand-drawn wavy accent bar used under the hero title.
 */
export function HandDrawnAccent({ sx }) {
    return (
        <Box
            component="svg"
            viewBox="0 0 180 12"
            fill="none"
            aria-hidden="true"
            sx={{ width: 136, height: 10, display: 'block', ...sx }}
        >
            <path
                d="M3 8.5C32 3.5 60 10.5 92 6C124 1.5 152 7.5 177 4.2"
                stroke="#C62828"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.7"
            />
        </Box>
    );
}

/**
 * Delicate viewfinder / field-specimen corner crop marks for the empty dropzone.
 */
export function CornerCropMarks({ active = false }) {
    const color = active ? 'rgba(46, 111, 64, 0.55)' : 'rgba(198, 40, 40, 0.28)';
    const common = {
        position: 'absolute',
        width: 18,
        height: 18,
        pointerEvents: 'none',
        zIndex: 1,
        transition: 'border-color 200ms ease, transform 200ms ease',
    };
    return (
        <>
            <Box sx={{ ...common, top: 14, left: 14, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}`, borderTopLeftRadius: 6 }} />
            <Box sx={{ ...common, top: 14, right: 14, borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}`, borderTopRightRadius: 6 }} />
            <Box sx={{ ...common, bottom: 14, left: 14, borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}`, borderBottomLeftRadius: 6 }} />
            <Box sx={{ ...common, bottom: 14, right: 14, borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}`, borderBottomRightRadius: 6 }} />
        </>
    );
}
