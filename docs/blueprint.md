# **App Name**: GymGenius

## Core Features:

- Hamburger Menu Navigation: Implement a responsive hamburger menu with navigation options for 'Create Routines', 'Saved Routines', and 'My Statistics'.
- Routine Creation Page: Design routine creation page with options for 'Today's Routine' and 'Weekly Routine' setup.
- Input Fields for Daily Routine: For 'Today's Routine', include input fields for workout focus and additional personal data like injuries. Collect the desired workout, plus data like the gym-goer's injuries. The LLM tool will use these as appropriate when generating the workouts.
- Workout Routine Generation with Gemini: Use the Gemini API to generate workout routines based on user inputs. Return data as a JSON format, including the name and number of repetitions of the exercises. Include a LLM-powered tool that considers workout focus and personal limitations when creating the plan.
- Display Generated Routine: Display generated routine data including exercise name, repetitions, sets, and rest time. Also, show a description of how to properly perform the exercise, upon request.
- Exercise Replacement: Enable users to swap out one exercise at a time, replacing it with another AI-generated exercise. Each list item will contain a button to regenerate it using the LLM.
- User Authentication and Routine Saving with Firebase: Set up user authentication and secure storage of workout routines linked to user profiles in Firebase.

## Style Guidelines:

- Primary color: Deep Red (#941B0C) to represent energy and intensity.
- Background color: Desaturated Red (#F2DED7) for a softer base.
- Accent color: Analogous Violet (#522dcc), to provide contrast without disrupting harmony.
- Font pairing: 'Space Grotesk' (sans-serif) for headings, and 'Inter' (sans-serif) for body.
- Use modern, fitness-themed icons for exercises and navigation.
- Ensure a responsive layout that adapts to different screen sizes, providing a consistent experience across devices.
- Implement subtle transitions and animations to enhance user interaction and provide visual feedback.