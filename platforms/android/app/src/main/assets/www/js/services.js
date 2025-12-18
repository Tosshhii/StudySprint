angular.module('studySprintApp')
    .factory('TaskService', function() {
        var tasks = [];
        var completedTasks = [];
        
        // Dynamic subjects list with color; persisted in localStorage
        var subjects = [];

        // Load tasks & subjects from localStorage
        function loadTasks() {
            var stored = localStorage.getItem('studySprintTasks');
            if (stored) {
                tasks = JSON.parse(stored);
            }
            var storedCompleted = localStorage.getItem('studySprintCompleted');
            if (storedCompleted) {
                completedTasks = JSON.parse(storedCompleted);
            }
            var storedSubjects = localStorage.getItem('studySprintSubjects');
            if (storedSubjects) {
                subjects = JSON.parse(storedSubjects);
            } else {
                // default subjects
                subjects = [
                    { name: 'Capstone Project 2', color: '#2563eb' },
                    { name: 'Field Trips & Seminars', color: '#10b981' },
                    { name: 'Integrative Programming Technologies 2', color: '#8b5cf6' },
                    { name: 'Social and Professional Issues in Computing', color: '#f59e0b' },
                    { name: 'Mobile Applications Development', color: '#06b6d4' },
                    { name: 'Advance Web Development', color: '#ec4899' }
                ];
                saveSubjects();
            }
        }

        // Save tasks to localStorage with backup (Reliability)
        function saveTasks() {
            try {
                // Create backup before saving
                var currentData = localStorage.getItem('studySprintTasks');
                if (currentData) {
                    localStorage.setItem('studySprintTasks_backup', currentData);
                    localStorage.setItem('studySprintTasks_backupTime', new Date().toISOString());
                }
                localStorage.setItem('studySprintTasks', JSON.stringify(tasks));
            } catch (e) {
                console.error('Failed to save tasks:', e);
                // Attempt recovery from backup
                if (e.name === 'QuotaExceededError') {
                    alert('Storage limit reached. Please clear some completed tasks.');
                }
            }
        }

        function saveCompleted() {
            try {
                var currentData = localStorage.getItem('studySprintCompleted');
                if (currentData) {
                    localStorage.setItem('studySprintCompleted_backup', currentData);
                }
                localStorage.setItem('studySprintCompleted', JSON.stringify(completedTasks));
            } catch (e) {
                console.error('Failed to save completed tasks:', e);
            }
        }

        function saveSubjects() {
            try {
                localStorage.setItem('studySprintSubjects', JSON.stringify(subjects));
            } catch (e) {
                console.error('Failed to save subjects:', e);
            }
        }

        // Initialize on load
        loadTasks();

        return {
            getAllTasks: function() {
                // Return a sorted copy to avoid mutating the original array order
                return tasks.slice().sort(function(a, b) {
                    return new Date(a.dueDate) - new Date(b.dueDate);
                });
            },
            
            getCompletedTasks: function() {
                return completedTasks;
            },
            
            addTask: function(title, subject, dueDate, dueTime) {
                // Input validation (Functional Suitability)
                if (!title || typeof title !== 'string') {
                    throw new Error('Task title is required and must be a string');
                }
                if (!subject || typeof subject !== 'string') {
                    throw new Error('Subject is required and must be a string');
                }
                if (!dueDate) {
                    throw new Error('Due date is required');
                }
                
                // Sanitize inputs (Security - prevent XSS)
                var sanitizedTitle = title.trim().substring(0, 100).replace(/</g, '&lt;').replace(/>/g, '&gt;');
                var sanitizedSubject = subject.trim().substring(0, 50);
                
                // Validate date
                var parsedDate = new Date(dueDate);
                if (isNaN(parsedDate.getTime())) {
                    throw new Error('Invalid due date format');
                }
                
                // Normalize dueTime to HH:MM regardless of input type
                var normalizedTime = '';
                if (dueTime) {
                    if (dueTime instanceof Date) {
                        var hh = dueTime.getHours();
                        var mm = dueTime.getMinutes();
                        normalizedTime = (hh < 10 ? '0' + hh : '' + hh) + ':' + (mm < 10 ? '0' + mm : '' + mm);
                    } else if (typeof dueTime === 'string') {
                        if (dueTime.indexOf('T') > -1) {
                            normalizedTime = dueTime.split('T')[1].substring(0, 5);
                        } else if (/^\d{2}:\d{2}/.test(dueTime)) {
                            normalizedTime = dueTime.substring(0, 5);
                        } else {
                            normalizedTime = dueTime;
                        }
                    }
                }
                
                var task = {
                    id: Date.now(),
                    title: sanitizedTitle,
                    subject: sanitizedSubject,
                    dueDate: dueDate,
                    dueTime: normalizedTime,
                    color: this.getSubjectColor(subject),
                    createdDate: new Date().toISOString()
                };
                tasks.push(task);
                saveTasks();
                return task;
            },
            
            removeTask: function(taskId) {
                tasks = tasks.filter(function(t) {
                    return t.id !== taskId;
                });
                saveTasks();
            },
            
            removeCompletedTask: function(taskId) {
                completedTasks = completedTasks.filter(function(t) {
                    return t.id !== taskId;
                });
                saveCompleted();
            },
            
            markComplete: function(taskId) {
                var task = tasks.find(function(t) {
                    return t.id === taskId;
                });
                if (task) {
                    var now = new Date();
                    task.completedDate = now.toISOString();
                    // Store completion time in HH:MM format
                    var hours = now.getHours().toString().padStart(2, '0');
                    var minutes = now.getMinutes().toString().padStart(2, '0');
                    task.completedTime = hours + ':' + minutes;
                    completedTasks.push(task);
                    this.removeTask(taskId);
                    saveCompleted();
                }
            },
            
            markIncomplete: function(taskId) {
                var task = completedTasks.find(function(t) {
                    return t.id === taskId;
                });
                if (task) {
                    delete task.completedDate;
                    delete task.completedTime;
                    tasks.push(task);
                    completedTasks = completedTasks.filter(function(t) {
                        return t.id !== taskId;
                    });
                    saveTasks();
                    saveCompleted();
                }
            },
            
            getSubjectColor: function(subjectName) {
                var match = subjects.find(function(s) { return s.name === subjectName; });
                return match ? match.color : '#95A5A6';
            },
            
            getSubjects: function() {
                return subjects.map(function(s) { return s.name; });
            },

            getSubjectsWithColors: function() {
                return subjects.slice();
            },

            addSubject: function(name, color) {
                if (!name) return;
                // prevent duplicates (case-insensitive)
                var exists = subjects.some(function(s) { return s.name.toLowerCase() === name.toLowerCase(); });
                if (exists) return;
                subjects.push({ name: name, color: color || '#34495E' });
                saveSubjects();
            },

            removeSubject: function(name) {
                subjects = subjects.filter(function(s) { return s.name !== name; });
                saveSubjects();
            },
            
            isOverdue: function(dueDate, dueTime) {
                var now = new Date();
                var due = new Date(dueDate);
                
                // If time is provided, check exact date+time
                if (dueTime) {
                    var timeParts = dueTime.split(':');
                    if (timeParts.length === 2) {
                        due.setHours(parseInt(timeParts[0], 10), parseInt(timeParts[1], 10), 0, 0);
                        return due < now;
                    }
                }
                
                // No time provided - check if date is before today
                var todayMidnight = new Date();
                todayMidnight.setHours(0, 0, 0, 0);
                due.setHours(0, 0, 0, 0);
                return due < todayMidnight;
            },
            
            isDueToday: function(dueDate, dueTime) {
                var today = new Date();
                today.setHours(0, 0, 0, 0);
                var due = new Date(dueDate);
                due.setHours(0, 0, 0, 0);
                
                // Only return true if same day AND not overdue
                if (due.getTime() === today.getTime()) {
                    // If there's a time, check if it's still upcoming
                    if (dueTime) {
                        return !this.isOverdue(dueDate, dueTime);
                    }
                    return true;
                }
                return false;
            },
            
            isDueTomorrow: function(dueDate) {
                var tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                tomorrow.setHours(0, 0, 0, 0);
                var due = new Date(dueDate);
                due.setHours(0, 0, 0, 0);
                return due.getTime() === tomorrow.getTime();
            },
            
            getDueSoon: function(dueDate) {
                var today = new Date();
                today.setHours(0, 0, 0, 0);
                var due = new Date(dueDate);
                due.setHours(0, 0, 0, 0);
                
                // Calculate Sunday of current week (week starts Sunday)
                var currentDay = today.getDay(); // 0=Sunday, 1=Monday, ..., 6=Saturday
                var sunday = new Date(today);
                sunday.setDate(today.getDate() - currentDay); // Go back to Sunday
                sunday.setHours(0, 0, 0, 0);
                
                // Calculate Saturday (end of week)
                var saturday = new Date(sunday);
                saturday.setDate(sunday.getDate() + 6);
                saturday.setHours(23, 59, 59, 999);
                
                // Check if due date is within this week (Sunday-Saturday) and not today/tomorrow
                var daysDiff = (due - today) / (1000 * 60 * 60 * 24);
                return due >= sunday && due <= saturday && daysDiff > 1;
            },
            
            clearAllCompleted: function() {
                completedTasks = [];
                saveCompleted();
            },
            
            // Data export for backup (Reliability & Portability)
            exportData: function() {
                return {
                    version: '1.0',
                    exportDate: new Date().toISOString(),
                    tasks: tasks,
                    completedTasks: completedTasks,
                    subjects: subjects
                };
            },
            
            // Data import for recovery (Reliability)
            importData: function(data) {
                try {
                    if (!data || !data.tasks || !data.completedTasks || !data.subjects) {
                        throw new Error('Invalid import data format');
                    }
                    tasks = data.tasks;
                    completedTasks = data.completedTasks;
                    subjects = data.subjects;
                    saveTasks();
                    saveCompleted();
                    saveSubjects();
                    return true;
                } catch (e) {
                    console.error('Import failed:', e);
                    return false;
                }
            },
            
            // Recover from backup (Reliability)
            recoverFromBackup: function() {
                try {
                    var backup = localStorage.getItem('studySprintTasks_backup');
                    if (backup) {
                        tasks = JSON.parse(backup);
                        saveTasks();
                        return true;
                    }
                    return false;
                } catch (e) {
                    console.error('Recovery failed:', e);
                    return false;
                }
            },
            
            // Get data statistics (Performance monitoring)
            getDataStats: function() {
                return {
                    totalTasks: tasks.length,
                    completedTasks: completedTasks.length,
                    subjects: subjects.length,
                    lastBackup: localStorage.getItem('studySprintTasks_backupTime')
                };
            }
        };
    });
