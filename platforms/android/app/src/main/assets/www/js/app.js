angular.module('studySprintApp', ['ionic'])
    .config(function($stateProvider, $urlRouterProvider) {
        $stateProvider
            .state('app', {
                url: '/app',
                abstract: true,
                templateUrl: 'templates/menu.html'
            })
            .state('app.dashboard', {
                url: '/dashboard',
                views: {
                    'menuContent': {
                        templateUrl: 'templates/dashboard.html',
                        controller: 'DashboardCtrl'
                    }
                }
            })
            .state('app.completed', {
                url: '/completed',
                views: {
                    'menuContent': {
                        templateUrl: 'templates/completed.html',
                        controller: 'CompletedCtrl'
                    }
                }
            });

        $urlRouterProvider.otherwise('/app/dashboard');
    })
    .run(function($ionicPlatform, $rootScope) {
        $rootScope.deviceReady = false;
        $ionicPlatform.ready(function() {
            $rootScope.deviceReady = true;
            if(window.cordova && window.cordova.plugins && window.cordova.plugins.Keyboard) {
                cordova.plugins.Keyboard.hideKeyboardAccessoryBar(true);
                cordova.plugins.Keyboard.disableScroll(true);
            }
            if(window.StatusBar) {
                StatusBar.styleDefault();
            }
        });
    });
