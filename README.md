# StudySprint - Student Deadline Tracker

A lightweight, distraction-free mobile app designed to help students track homework and project deadlines across different subjects.

## Overview

StudySprint solves the problem of missed deadlines by centralizing all assignments in one simple app that highlights what needs immediate attention. Unlike complex student planners, StudySprint focuses on one question: **"What is due next?"**

## Features

- **Quick Add Task**: Simple input form to add assignments with subject and due date
- **Priority Dashboard**: Tasks sorted by urgency with visual highlighting for overdue, today, and upcoming deadlines
- **Subject Color Coding**: Color-coded tags (Math, Science, English, etc.) for quick visual scanning
- **Progress Tracking**: Completed tasks tab to track finished assignments and feel accomplishment
- **Local Storage**: All data saved locally on device - no internet required
- **Smart Sorting**: Automatic organization by due date with urgent items at the top

## Tech Stack

- **Ionic Framework 1.3.3**: Modern mobile UI components
- **AngularJS**: MVC architecture for app logic
- **Apache Cordova**: Cross-platform mobile deployment (Android/iOS)
- **Ionic Storage**: Local storage for persistent data
- **HTML5/CSS3**: Responsive design

## Project Structure

```
StudySprint/
├── www/                          # Web application root
│   ├── index.html               # Main HTML file
│   ├── css/
│   │   └── style.css            # Custom styling
│   ├── js/
│   │   ├── app.js              # App configuration and routing
│   │   ├── controllers.js       # Angular controllers
│   │   └── services.js          # Task service with local storage
│   └── templates/
│       ├── menu.html            # Side menu template
│       ├── dashboard.html       # Main task list view
│       ├── completed.html       # Completed tasks view
│       └── add-task-modal.html  # Add task form modal
├── config.xml                   # Cordova configuration
├── package.json                 # Dependencies
└── README.md                    # This file
```

## Setup Instructions

### Prerequisites
- Node.js and npm
- Ionic CLI: `npm install -g ionic cordova`
- Android SDK (for Android builds)
- Xcode (for iOS builds on macOS)

### Installation

1. Navigate to the project directory:
```bash
cd StudySprint
```

2. Install dependencies:
```bash
npm install
```

3. For Ionic 1 projects, ensure you have the Ionic CLI v1:
```bash
npm install -g ionic@1.7.16
```

### Development

Run the app in the browser with live reload:
```bash
ionic serve
```

This opens the app at `http://localhost:8100` with live reload enabled.

### Building for Android

1. Add Android platform:
```bash
ionic platform add android
```

2. Build the APK:
```bash
ionic build android
```

3. Run on Android device/emulator:
```bash
ionic run android
```

The APK will be generated at: `platforms/android/build/outputs/apk/android-debug.apk`

### Building for iOS

1. Add iOS platform (macOS only):
```bash
ionic platform add ios
```

2. Build for iOS:
```bash
ionic build ios
```

3. Open in Xcode and build:
```bash
open platforms/ios/StudySprint.xcodeproj
```

## Usage

### Adding a Task

1. Tap the **+** button (floating action button) at the bottom right
2. Enter the assignment title
3. Select the subject from dropdown
4. Pick the due date
5. Tap "Add Task"

### Managing Tasks

- **Mark Complete**: Tap the ✓ checkmark button to move task to Completed
- **Delete Task**: Tap the trash icon to permanently remove
- **View Completed**: Use side menu or swipe to access Completed Tasks tab

### Subject Color Coding

Tasks are color-coded by subject:
- 🔴 **Math** - Red
- 🔵 **Science** - Blue
- 🟣 **English** - Purple
- 🟠 **History** - Orange
- 🟢 **PE** - Green
- 🟠 **Art** - Dark Orange
- ⚫ **Computer Science** - Dark Gray
- ⚪ **Other** - Light Gray

### Priority Indicators

- ⚠️ **Overdue** - Red background (past due date)
- 🔴 **Due Today** - Red background
- 🟡 **Due Tomorrow** - Orange background
- 🔵 **Due Soon** - Blue background (within 7 days)

## Data Storage

All tasks are stored in the browser's localStorage:
- `studySprintTasks`: Active tasks
- `studySprintCompleted`: Completed tasks

Data persists even when the app is closed. To clear all data, clear browser cache or localStorage.

## Core Functionality (CRUD)

### Create
- `TaskService.addTask(title, subject, dueDate)` - Add new assignment

### Read
- `TaskService.getAllTasks()` - Get all active tasks
- `TaskService.getCompletedTasks()` - Get completed tasks

### Update
- `TaskService.markComplete(taskId)` - Move task to completed
- `TaskService.markIncomplete(taskId)` - Move task back to active

### Delete
- `TaskService.removeTask(taskId)` - Delete a task

## Customization

### Adding New Subjects

Edit `services.js` and add to `subjectColors` object:
```javascript
var subjectColors = {
    'NewSubject': '#YOURCOLOR',
    // ... existing subjects
};
```

### Changing Colors

Modify the hex color codes in `subjectColors` object in `services.js`

### Styling

Main styles are in `www/css/style.css`. Key classes:
- `.task-item` - Task list item
- `.task-overdue` - Overdue task styling
- `.task-today` - Today's task styling
- `.task-tomorrow` - Tomorrow's task styling
- `.task-soon` - Coming soon styling

## Browser Compatibility

- Chrome/Chromium
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## Known Limitations

- Ionic 1 is legacy; consider upgrading to Ionic 4+ for production apps
- No cloud sync (local storage only)
- No recurring tasks
- No notifications/reminders
- No collaboration features

## Future Enhancements

- Push notifications for upcoming deadlines
- Cloud synchronization (Firebase/AWS)
- Recurring tasks support
- Subject-based analytics and statistics
- Dark mode
- Multiple user accounts
- Calendar view
- Grade tracking integration

## License

MIT

## Support

For issues or feature requests, please open an issue in the project repository.

---

**Created**: December 2025
**Version**: 1.0.0
**Status**: Ready for Development
