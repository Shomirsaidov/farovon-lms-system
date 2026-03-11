import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import CourseDetail from '../views/CourseDetail.vue';
import AdminLogin from '../views/AdminLogin.vue';
import AdminPanel from '../views/AdminPanel.vue';
import PostPage from '../views/PostPage.vue';
import UserProfile from '../views/UserProfile.vue';

import AppShell from '../views/AppShell.vue';
import ProfileView from '../components/dashboard/ProfileView.vue';
import CourseLibrary from '../components/dashboard/CourseLibrary.vue';
import FeedView from '../components/dashboard/FeedView.vue';
import LeaderboardView from '../components/dashboard/LeaderboardView.vue';
import MarketplaceView from '../components/dashboard/MarketplaceView.vue';
import ProductDetailView from '../components/dashboard/ProductDetailView.vue';
import AnalyticsView from '../views/AnalyticsView.vue';

import SeedEvolution from '../views/SeedEvolution.vue';

const routes = [
    // Auth
    { path: '/', name: 'Login', component: Login },
    { path: '/register', name: 'Register', component: Register },

    // App Layout Wrapper
    {
        path: '/dashboard',
        component: AppShell,
        children: [
            { path: '', redirect: '/dashboard/feed' },
            { path: 'profile', name: 'MyProfile', component: ProfileView },
            { path: 'courses', name: 'CourseLibrary', component: CourseLibrary },
            { path: 'feed', name: 'Feed', component: FeedView },
            { path: 'leaderboard', name: 'Leaderboard', component: LeaderboardView },
            { path: 'marketplace', name: 'Marketplace', component: MarketplaceView },
            { path: 'marketplace/product/:id', name: 'MarketplaceProduct', component: ProductDetailView },
            { path: 'analytics', name: 'MyAnalytics', component: AnalyticsView },
            { path: 'course/:id', name: 'CourseDetail', component: CourseDetail },
            { path: 'post/:id', name: 'PostPage', component: PostPage },
            { path: 'u/:id', name: 'UserProfile', component: UserProfile },
            { path: 'lesson/:id', name: 'LessonWorkspace', component: () => import('../views/LessonView.vue') },
            { path: 'seed', name: 'SeedEvolution', component: SeedEvolution },
            { path: 'ai', name: 'FarovonAI', component: () => import('../views/FarovonAIView.vue') },
        ]
    },

    // Legacy / direct paths (keep them or redirect them for compatibility)
    { path: '/course/:id', redirect: to => `/dashboard/course/${to.params.id}` },
    { path: '/post/:id', redirect: to => `/dashboard/post/${to.params.id}` },
    { path: '/profile/:id', redirect: to => `/dashboard/u/${to.params.id}` },

    // Admin
    { path: '/admin', name: 'AdminLogin', component: AdminLogin },
    { path: '/admin/panel', name: 'AdminPanel', component: AdminPanel },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
