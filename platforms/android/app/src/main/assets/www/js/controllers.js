angular.module('studySprintApp')
    .controller('MenuCtrl', function($scope, $state, $ionicSideMenuDelegate, $ionicModal, $ionicPlatform, $rootScope, TaskService) {
        
        // Update stats whenever view changes
        $scope.$on('$stateChangeSuccess', function() {
            $scope.updateStats();
            $scope.refreshSubjects();
        });
        
        // Initial load
        $scope.updateStats = function() {
            $scope.activeTasks = TaskService.getAllTasks().length;
            $scope.completedTasks = TaskService.getCompletedTasks().length;
        };
        
        // Subjects
        $scope.refreshSubjects = function() {
            $scope.subjects = TaskService.getSubjectsWithColors();
        };
        
        // Subject Manager Modal
        $ionicModal.fromTemplateUrl('templates/manage-subjects.html', {
            scope: $scope,
            animation: 'slide-in-up'
        }).then(function(modal) {
            $scope.subjectsModal = modal;
        });
        
        // Help Modal
        $ionicModal.fromTemplateUrl('templates/help.html', {
            scope: $scope,
            animation: 'slide-in-up'
        }).then(function(modal) {
            $scope.helpModal = modal;
        });

        $scope.openSubjectManager = function() {
            $scope.newSubject = { name: '', color: '#34495E' };
            $scope.refreshSubjects();
            $scope.subjectsModal.show();
        };
        
        $scope.closeSubjectManager = function() {
            $scope.subjectsModal.hide();
        };
        
        $scope.addSubject = function() {
            if ($scope.newSubject && $scope.newSubject.name) {
                TaskService.addSubject($scope.newSubject.name.trim(), $scope.newSubject.color);
                $scope.newSubject = { name: '', color: '#34495E' };
                $scope.refreshSubjects();
            }
        };
        
        $scope.removeSubject = function(name) {
            TaskService.removeSubject(name);
            $scope.refreshSubjects();
        };

        // Help handlers
        $scope.openHelpModal = function() {
            if ($scope.helpModal) {
                $scope.helpModal.show();
            }
        };

        $scope.closeHelpModal = function() {
            if ($scope.helpModal) {
                $scope.helpModal.hide();
            }
        };
        
        // Check if current state is active
        $scope.isActive = function(stateName) {
            return $state.current.name === stateName;
        };
        
        // Clear all completed tasks
        $scope.clearAllCompleted = function() {
            if (confirm('Are you sure you want to delete all completed tasks? This cannot be undone.')) {
                TaskService.clearAllCompleted();
                $scope.updateStats();
                $ionicSideMenuDelegate.toggleLeft();
            }
        };
        
        // Export data as PDF (Reliability & Portability)
        $scope.exportData = function() {
            // Ensure Cordova is ready before accessing plugins to avoid false "browser mode"
            if (window.cordova && !$rootScope.deviceReady) {
                alert('Initializing device services. Please try export again in a moment.');
                return;
            }
            try {
                var data = TaskService.exportData();
                var jsPDFCtor = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : window.jsPDF;
                if (!jsPDFCtor) throw new Error('jsPDF not available');

                var doc = new jsPDFCtor({ unit: 'pt', format: 'a4' });
                var left = 40, top = 60, y = top, lh = 18, pageHeight = doc.internal.pageSize.getHeight();

                function ensureSpace(lines) {
                    if (y + lines * lh > pageHeight - 40) {
                        doc.addPage();
                        y = top;
                    }
                }
                function formatTime12(t) {
                    if (!t) return '';
                    try {
                        var hhmm = null;
                        if (t instanceof Date) {
                            var h = t.getHours(), m = t.getMinutes();
                            hhmm = (h < 10 ? '0' + h : '' + h) + ':' + (m < 10 ? '0' + m : '' + m);
                        } else if (typeof t === 'string') {
                            if (t.indexOf('T') > -1) hhmm = t.split('T')[1].substring(0,5);
                            else if (/^\d{2}:\d{2}/.test(t)) hhmm = t.substring(0,5);
                        }
                        if (!hhmm) return '' + t;
                        var parts = hhmm.split(':'), h = parseInt(parts[0],10), m = parts[1];
                        var ampm = h >= 12 ? 'PM' : 'AM';
                        h = h % 12; if (!h) h = 12;
                        return h + ':' + m + ' ' + ampm;
                    } catch(e){ return '' + t; }
                }

                // Header
                doc.setFont('helvetica','bold');
                doc.setFontSize(18);
                doc.text('StudySprint Backup', left, y); y += 24;
                doc.setFont('helvetica','normal');
                doc.setFontSize(10);
                doc.text('Exported: ' + new Date().toLocaleString(), left, y); y += 20;

                // Active tasks
                doc.setFont('helvetica','bold');
                doc.setFontSize(12);
                doc.text('Active Tasks (' + data.tasks.length + ')', left, y); y += 16;
                doc.setFont('helvetica','normal');
                doc.setFontSize(11);
                data.tasks.forEach(function(t, idx){
                    ensureSpace(2);
                    var dueDateStr = new Date(t.dueDate).toLocaleDateString();
                    var timeStr = formatTime12(t.dueTime);
                    doc.text((idx+1)+'. ' + t.title, left, y); y += lh;
                    doc.text('   Subject: ' + t.subject + ' | Due: ' + dueDateStr + (timeStr ? (' at ' + timeStr) : ''), left, y); y += lh;
                });

                // Completed tasks
                ensureSpace(2);
                doc.setFont('helvetica','bold');
                doc.setFontSize(12);
                doc.text('Completed Tasks (' + data.completedTasks.length + ')', left, y); y += 16;
                doc.setFont('helvetica','normal');
                doc.setFontSize(11);
                data.completedTasks.forEach(function(t, idx){
                    ensureSpace(2);
                    var dueDateStr = new Date(t.dueDate).toLocaleDateString();
                    var doneDate = t.completedDate ? new Date(t.completedDate) : null;
                    var doneDateStr = doneDate ? doneDate.toLocaleDateString() : '';
                    var doneTimeStr = doneDate ? formatTime12(doneDate) : '';
                    var timeStr = formatTime12(t.dueTime);
                    doc.text((idx+1)+'. ' + t.title, left, y); y += lh;
                    doc.text('   Subject: ' + t.subject + ' | Due: ' + dueDateStr + (timeStr ? (' at ' + timeStr) : '') + (doneDateStr ? (' | Done: ' + doneDateStr + (doneTimeStr ? (' at ' + doneTimeStr) : '')) : ''), left, y); y += lh;
                });

                // Subjects
                ensureSpace(2);
                doc.setFont('helvetica','bold');
                doc.setFontSize(12);
                doc.text('Subjects (' + data.subjects.length + ')', left, y); y += 16;
                doc.setFont('helvetica','normal');
                doc.setFontSize(11);
                data.subjects.forEach(function(s){ ensureSpace(1); doc.text('- ' + (s.name || s), left, y); y += lh; });

                var filename = 'studysprint-backup-' + new Date().toISOString().split('T')[0] + '.pdf';

                function savePdf(docInstance, name) {
                    // Check if running in Cordova
                    if (!window.cordova || !window.cordova.file) {
                        alert('Running in browser mode - downloading PDF');
                        return docInstance.save(name);
                    }

                    // Check if file plugin is available
                    if (!window.resolveLocalFileSystemURL) {
                        alert('File plugin not available - downloading PDF');
                        return docInstance.save(name);
                    }

                    // Request runtime permissions for Android 6.0+ BEFORE attempting file access
                    function performSaveWithPermissions() {
                        // Saving to app-specific external data directory generally doesn't require runtime storage permission
                        performFileSave();
                    }

                    function performFileSave() {
                        // Generate PDF as Blob for Cordova FileWriter
                        var blob = docInstance.output('blob');
                        
                        // Prefer app-specific external data directory (no MANAGE_EXTERNAL_STORAGE required)
                        // Example: /storage/emulated/0/Android/data/<package>/files/
                        var targetDir = cordova.file.externalDataDirectory;

                        function handleError(err) {
                            console.error('Filesystem error:', err);
                            alert('Failed to save PDF: ' + (err.message || JSON.stringify(err)) + '. Trying browser download...');
                            docInstance.save(name);
                        }

                        window.resolveLocalFileSystemURL(targetDir, function(dir) {
                            dir.getFile(name, { create: true, exclusive: false }, function(fileEntry) {
                                fileEntry.createWriter(function(writer) {
                                    writer.onwriteend = function() {
                                        var nativePath = fileEntry.nativeURL || fileEntry.toURL();
                                        console.log('PDF saved to:', nativePath);
                                        
                                        // Try to open with file-opener2
                                        if (window.cordova.plugins && cordova.plugins.fileOpener2) {
                                            cordova.plugins.fileOpener2.open(
                                                nativePath,
                                                'application/pdf',
                                                {
                                                    error: function(e) {
                                                        alert('PDF saved to app storage:\n' + nativePath + '\n\nCould not open automatically. Please open from your file manager.');
                                                    },
                                                    success: function() {
                                                        alert('PDF saved and opened successfully!');
                                                    }
                                                }
                                            );
                                        } else {
                                            alert('PDF saved successfully to app storage:\n' + nativePath + '\n\nOpen it from your file manager.');
                                        }
                                    };
                                    writer.onerror = function(e) {
                                        console.error('Write failed:', e);
                                        handleError(e);
                                    };
                                    writer.write(blob);
                                }, handleError);
                            }, handleError);
                        }, handleError);
                    }

                    performSaveWithPermissions();
                }

                savePdf(doc, filename);
            } catch (error) {
                console.error('Export failed:', error);
                alert('Failed to export PDF. Please try again.');
            }
        };
        
        $scope.updateStats();
        $scope.refreshSubjects();
    })
    .controller('DashboardCtrl', function($scope, $ionicModal, TaskService, $timeout) {
        
        $scope.tasks = [];
        $scope.newTask = {};
        $scope.subjects = TaskService.getSubjects();
        $scope.isLoading = false; // Performance indicator
        $scope.selectedTask = null;
        
        $scope.$ionicModal = $ionicModal;
        
        // Create add task modal
        $ionicModal.fromTemplateUrl('templates/add-task-modal.html', {
            scope: $scope,
            animation: 'slide-in-up'
        }).then(function(modal) {
            $scope.addTaskModal = modal;
        });

        // Create task detail modal
        $ionicModal.fromTemplateUrl('templates/task-detail-modal.html', {
            scope: $scope,
            animation: 'slide-in-up'
        }).then(function(modal) {
            $scope.taskDetailModal = modal;
        });
        
        // Refresh task list
        $scope.refreshTasks = function() {
            $scope.tasks = TaskService.getAllTasks();
            $timeout(function() {
                $scope.$broadcast('scroll.refreshComplete');
            }, 500);
        };
        
        // Initialize tasks on controller load
        $scope.refreshTasks();
        
        // Open add task modal
        $scope.openAddTaskModal = function() {
            // refresh subjects before opening
            $scope.subjects = TaskService.getSubjects();
            var today = new Date();
            $scope.today = today.toISOString().split('T')[0];
            // For the date input, we need to pass a Date object, not a string
            $scope.newTask = {
                subject: $scope.subjects[0],
                dueDate: today,
                dueTime: ''
            };
            $scope.addTaskModal.show();
            // Scroll to top of modal
            setTimeout(function() {
                var modalContent = document.querySelector('.modal-content');
                if (modalContent) {
                    modalContent.scrollTop = 0;
                }
            }, 100);
        };
        
        // Get subject color for preview
        $scope.getSubjectColor = function(subject) {
            return TaskService.getSubjectColor(subject);
        };
        
        // Close add task modal
        $scope.closeAddTaskModal = function() {
            $scope.addTaskModal.hide();
        };
        
        // Open task detail modal
        $scope.openTaskDetailModal = function(task) {
            $scope.selectedTask = angular.copy(task);
            $scope.taskDetailModal.show();
        };
        
        // Close task detail modal
        $scope.closeTaskDetailModal = function() {
            $scope.taskDetailModal.hide();
            $scope.selectedTask = null;
        };
        
        // Complete task from modal and close
        $scope.completeTaskFromModal = function(taskId) {
            $scope.completeTask(taskId);
            $scope.closeTaskDetailModal();
        };
        
        // Delete task from modal and close
        $scope.deleteTaskFromModal = function(taskId) {
            if (confirm('Are you sure you want to delete this task?')) {
                $scope.deleteTask(taskId);
                $scope.closeTaskDetailModal();
            }
        };
        
        // Add a new task with validation and error handling (Usability & Reliability)
        $scope.addTask = function() {
            try {
                if (!$scope.newTask.title || !$scope.newTask.title.trim()) {
                    alert('Please enter a task title');
                    return;
                }
                if (!$scope.newTask.subject) {
                    alert('Please select a subject');
                    return;
                }
                if (!$scope.newTask.dueDate) {
                    alert('Please select a due date');
                    return;
                }
                
                // Convert Date object to string format if needed (use local timezone to avoid date shifts)
                var dueDateValue = $scope.newTask.dueDate;
                if (dueDateValue instanceof Date) {
                    var year = dueDateValue.getFullYear();
                    var month = String(dueDateValue.getMonth() + 1).padStart(2, '0');
                    var day = String(dueDateValue.getDate()).padStart(2, '0');
                    dueDateValue = year + '-' + month + '-' + day;
                }
                
                // Normalize dueTime to HH:MM (handles Date, ISO, or string)
                var dueTime = $scope.newTask.dueTime;
                if (dueTime instanceof Date) {
                    var hh = dueTime.getHours();
                    var mm = dueTime.getMinutes();
                    dueTime = (hh < 10 ? '0' + hh : '' + hh) + ':' + (mm < 10 ? '0' + mm : '' + mm);
                } else if (typeof dueTime === 'string') {
                    if (dueTime.indexOf('T') > -1) {
                        dueTime = dueTime.split('T')[1].substring(0, 5);
                    } else if (/^\d{2}:\d{2}/.test(dueTime)) {
                        dueTime = dueTime.substring(0, 5);
                    }
                }
                
                TaskService.addTask($scope.newTask.title, $scope.newTask.subject, dueDateValue, dueTime);
                $scope.refreshTasks();
                $scope.closeAddTaskModal();
                $scope.newTask = {};
                
                // User feedback (Usability)
                $scope.showToast('Task added successfully!');
            } catch (error) {
                console.error('Failed to add task:', error);
                alert('Failed to add task: ' + error.message);
            }
        };
        
        // Toast notification helper (Usability)
        $scope.showToast = function(message) {
            var toast = document.createElement('div');
            toast.className = 'toast-notification';
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(function() {
                toast.classList.add('show');
            }, 10);
            setTimeout(function() {
                toast.classList.remove('show');
                setTimeout(function() {
                    document.body.removeChild(toast);
                }, 300);
            }, 2000);
        };
        
        // Mark task as complete (Performance feedback)
        $scope.completeTask = function(taskId) {
            $scope.isLoading = true;
            try {
                TaskService.markComplete(taskId);
                $scope.refreshTasks();
                $scope.showToast('Task completed! 🎉');
            } catch (error) {
                console.error('Failed to complete task:', error);
                alert('Failed to complete task. Please try again.');
            } finally {
                $scope.isLoading = false;
            }
        };
        
        // Delete a task (with confirmation)
        $scope.deleteTask = function(taskId) {
            if (confirm('Are you sure you want to delete this task?')) {
                try {
                    TaskService.removeTask(taskId);
                    $scope.refreshTasks();
                    $scope.showToast('Task deleted');
                } catch (error) {
                    console.error('Failed to delete task:', error);
                    alert('Failed to delete task. Please try again.');
                }
            }
        };
        
        // Get CSS class for task priority
        $scope.getTaskClass = function(task) {
            if (TaskService.isOverdue(task.dueDate, task.dueTime)) {
                return 'task-overdue';
            } else if (TaskService.isDueToday(task.dueDate, task.dueTime)) {
                return 'task-today';
            } else if (TaskService.isDueTomorrow(task.dueDate)) {
                return 'task-tomorrow';
            } else if (TaskService.getDueSoon(task.dueDate)) {
                return 'task-soon';
            }
            return '';
        };
        
        // Format due date for display
        $scope.formatDate = function(dateString) {
            var date = new Date(dateString);
            var today = new Date();
            today.setHours(0, 0, 0, 0);
            var tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            date.setHours(0, 0, 0, 0);
            
            if (date.getTime() === today.getTime()) {
                return 'Today';
            } else if (date.getTime() === tomorrow.getTime()) {
                return 'Tomorrow';
            } else if (date < today) {
                return date.toLocaleDateString() + ' (Overdue)';
            } else {
                return date.toLocaleDateString();
            }
        };
        
        // Format due time for display (accepts HH:MM string, ISO, or Date)
        $scope.formatTime = function(timeValue) {
            if (!timeValue) return '';
            
            try {
                var hhmm = null;
                
                // Handle Date object
                if (timeValue instanceof Date) {
                    var h = timeValue.getHours();
                    var m = timeValue.getMinutes();
                    hhmm = (h < 10 ? '0' + h : '' + h) + ':' + (m < 10 ? '0' + m : '' + m);
                } else if (typeof timeValue === 'string') {
                    // ISO datetime string
                    if (timeValue.indexOf('T') > -1) {
                        hhmm = timeValue.split('T')[1].substring(0, 5);
                    } else if (/^\d{2}:\d{2}/.test(timeValue)) {
                        hhmm = timeValue.substring(0, 5);
                    }
                }
                
                if (!hhmm) return '' + timeValue; // Fallback to raw
                
                var parts = hhmm.split(':');
                var hours = parseInt(parts[0], 10);
                var minutes = parseInt(parts[1], 10);
                var ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12;
                var minutesStr = minutes < 10 ? '0' + minutes : '' + minutes;
                return hours + ':' + minutesStr + ' ' + ampm;
            } catch (e) {
                return '' + timeValue;
            }
        };

        // Normalize time input to HH:MM format (accepts Date/string)
        $scope.formatTimeInput = function(timeValue) {
            if (!timeValue) return '';
            
            if (timeValue instanceof Date) {
                var h = timeValue.getHours();
                var m = timeValue.getMinutes();
                return (h < 10 ? '0' + h : '' + h) + ':' + (m < 10 ? '0' + m : '' + m);
            }
            if (typeof timeValue === 'string') {
                if (timeValue.indexOf('T') > -1) {
                    return timeValue.split('T')[1].substring(0, 5);
                }
                if (/^\d{2}:\d{2}/.test(timeValue)) {
                    return timeValue.substring(0, 5);
                }
            }
            return '' + timeValue;
        };
        
        // Get priority label (minimal, no emojis)
        $scope.getPriorityLabel = function(task) {
            if (TaskService.isOverdue(task.dueDate, task.dueTime)) {
                return 'Overdue';
            } else if (TaskService.isDueToday(task.dueDate, task.dueTime)) {
                return 'Due Today';
            } else if (TaskService.isDueTomorrow(task.dueDate)) {
                return 'Due Tomorrow';
            } else if (TaskService.getDueSoon(task.dueDate)) {
                return 'Due This Week';
            }
            return '';
        };
        
        // Cleanup modal
        $scope.$on('$destroy', function() {
            if ($scope.addTaskModal) {
                $scope.addTaskModal.remove();
            }
            if ($scope.taskDetailModal) {
                $scope.taskDetailModal.remove();
            }
        });
        
        // Initial load
        $scope.refreshTasks();
        
        // Refresh when returning to this view
        $scope.$on('$ionicView.enter', function() {
            $scope.refreshTasks();
        });
    })
    .controller('CompletedCtrl', function($scope, TaskService, $timeout, $ionicModal) {
        
        $scope.completedTasks = [];
        $scope.selectedCompletedTask = null;
        
        // Create completed task detail modal
        $ionicModal.fromTemplateUrl('templates/completed-task-modal.html', {
            scope: $scope,
            animation: 'slide-in-up'
        }).then(function(modal) {
            $scope.completedTaskDetailModal = modal;
        });
        
        // Open completed task detail modal
        $scope.openCompletedTaskDetailModal = function(task) {
            $scope.selectedCompletedTask = angular.copy(task);
            $scope.completedTaskDetailModal.show();
        };
        
        // Close completed task detail modal
        $scope.closeCompletedTaskDetailModal = function() {
            $scope.completedTaskDetailModal.hide();
            $scope.selectedCompletedTask = null;
        };
        
        // Move task back to active from modal and close
        $scope.moveBackToTasksFromModal = function(taskId) {
            $scope.moveBackToTasks(taskId);
            $scope.closeCompletedTaskDetailModal();
        };
        
        // Delete task from modal and close
        $scope.deleteCompletedTaskFromModal = function(taskId) {
            if (confirm('Are you sure you want to delete this completed task?')) {
                $scope.deleteTask(taskId);
                $scope.closeCompletedTaskDetailModal();
            }
        };
        $scope.selectedCompletedTask = null;
        
        $scope.refreshCompleted = function() {
            $scope.completedTasks = TaskService.getCompletedTasks();
            $timeout(function() {
                $scope.$broadcast('scroll.refreshComplete');
            }, 500);
        };
        
        // Initialize completed tasks on controller load
        $scope.refreshCompleted();
        
        $scope.moveBackToTasks = function(taskId) {
            TaskService.markIncomplete(taskId);
            $scope.refreshCompleted();
        };
        
        $scope.deleteTask = function(taskId) {
            TaskService.removeCompletedTask(taskId);
            $scope.refreshCompleted();
        };
        
        $scope.formatDate = function(dateString) {
            var date = new Date(dateString);
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
        };
        
        $scope.formatDateShort = function(dateString) {
            var date = new Date(dateString);
            return date.toLocaleDateString();
        };
        
        // Format due time for display (accepts HH:MM string, ISO, or Date)
        $scope.formatTime = function(timeValue) {
            if (!timeValue) return '';
            
            try {
                var hhmm = null;
                
                // Handle Date object
                if (timeValue instanceof Date) {
                    var h = timeValue.getHours();
                    var m = timeValue.getMinutes();
                    hhmm = (h < 10 ? '0' + h : '' + h) + ':' + (m < 10 ? '0' + m : '' + m);
                } else if (typeof timeValue === 'string') {
                    // ISO datetime string
                    if (timeValue.indexOf('T') > -1) {
                        hhmm = timeValue.split('T')[1].substring(0, 5);
                    } else if (/^\d{2}:\d{2}/.test(timeValue)) {
                        hhmm = timeValue.substring(0, 5);
                    }
                }
                
                if (!hhmm) return '';
                
                // Convert 24-hour to 12-hour format
                var parts = hhmm.split(':');
                var hours = parseInt(parts[0]);
                var minutes = parseInt(parts[1]);
                var ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12;
                var minutesStr = minutes < 10 ? '0' + minutes : '' + minutes;
                return hours + ':' + minutesStr + ' ' + ampm;
            } catch (e) {
                return '' + timeValue;
            }
        };
        
        $scope.getTaskColor = function(task) {
            return TaskService.getSubjectColor(task.subject);
        };
        
        // Check if task was completed on time
        $scope.isCompletedOnTime = function(task) {
            var dueDate = new Date(task.dueDate);
            var completedDate = new Date(task.completedDate);
            dueDate.setHours(23, 59, 59, 999);
            return completedDate <= dueDate;
        };
        
        // Get completed tasks this week
        $scope.getCompletedThisWeek = function() {
            var weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return $scope.completedTasks.filter(function(task) {
                return new Date(task.completedDate) >= weekAgo;
            }).length;
        };
        
        // Get most completed subject
        $scope.getTopSubject = function() {
            if ($scope.completedTasks.length === 0) return 'N/A';
            var subjects = {};
            $scope.completedTasks.forEach(function(task) {
                subjects[task.subject] = (subjects[task.subject] || 0) + 1;
            });
            var topSubject = Object.keys(subjects).reduce(function(a, b) {
                return subjects[a] > subjects[b] ? a : b;
            });
            return topSubject;
        };
        
        $scope.refreshCompleted();
        
        $scope.$on('$ionicView.enter', function() {
            $scope.refreshCompleted();
        });
        
        // Cleanup modal
        $scope.$on('$destroy', function() {
            if ($scope.completedTaskDetailModal) {
                $scope.completedTaskDetailModal.remove();
            }
        });
    });
