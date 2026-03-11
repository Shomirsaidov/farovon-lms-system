import { ref, computed } from 'vue';
import { mockAnalyticsData } from '../utils/mockAnalytics';

export function useAnalytics(period) {
    const data = ref(mockAnalyticsData);

    // Activity stats
    const filteredActivity = computed(() => {
        const today = new Date();
        let startDate = new Date();
        if (period.value === 'week') startDate.setDate(today.getDate() - 7);
        else if (period.value === 'month') startDate.setMonth(today.getMonth() - 1);
        else if (period.value === 'year') startDate.setFullYear(today.getFullYear() - 1);
        else return data.value.activity;

        return data.value.activity.filter(a => new Date(a.date) >= startDate);
    });

    const activeDaysCount = computed(() => {
        return filteredActivity.value.filter(a => a.score > 0).length;
    });

    const currentStreak = computed(() => {
        let streak = 0;
        const sorted = [...data.value.activity].sort((a, b) => new Date(b.date) - new Date(a.date));
        for (let i = 0; i < sorted.length; i++) {
            if (sorted[i].score > 3) streak++;
            else if (i === 0) continue; // Allow today/yesterday to be low
            else break;
        }
        return streak;
    });

    const bestStreak = computed(() => {
        let max = 0;
        let current = 0;
        const sorted = [...data.value.activity].sort((a, b) => new Date(a.date) - new Date(b.date));
        for (let d of sorted) {
            if (d.score > 3) {
                current++;
                if (current > max) max = current;
            } else {
                current = 0;
            }
        }
        return max;
    });

    // Quiz stats
    const filteredQuizzes = computed(() => {
        const today = new Date();
        let startDate = new Date();
        if (period.value === 'week') startDate.setDate(today.getDate() - 7);
        else if (period.value === 'month') startDate.setMonth(today.getMonth() - 1);
        else if (period.value === 'year') startDate.setFullYear(today.getFullYear() - 1);
        else return data.value.quizzes;

        return data.value.quizzes.filter(q => new Date(q.date) >= startDate);
    });

    const quizStats = computed(() => {
        if (filteredQuizzes.value.length === 0) return { avg: 0, best: 0, worst: 0 };
        const scores = filteredQuizzes.value.map(q => q.score);
        return {
            avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
            best: Math.max(...scores),
            worst: Math.min(...scores)
        };
    });

    // Time entries stats
    const filteredTime = computed(() => {
        const today = new Date();
        let startDate = new Date();
        if (period.value === 'week') startDate.setDate(today.getDate() - 7);
        else if (period.value === 'month') startDate.setMonth(today.getMonth() - 1);
        else if (period.value === 'year') startDate.setFullYear(today.getFullYear() - 1);
        else return data.value.timeEntries;

        return data.value.timeEntries.filter(t => new Date(t.date) >= startDate);
    });

    const totalTimeSeconds = computed(() => {
        return filteredTime.value.reduce((acc, t) => acc + t.duration_seconds, 0);
    });

    const dailyAverageSeconds = computed(() => {
        if (filteredActivity.value.length === 0) return 0;
        return Math.round(totalTimeSeconds.value / activeDaysCount.value || 1);
    });

    // Course/Material progress stats
    const progressStats = computed(() => {
        // These are just totals from the mock for now
        return {
            courses: data.value.progress.coursesCompleted,
            materials: data.value.progress.materialsViewed,
            periodCompleted: Math.floor(Math.random() * 5) + 1 // Randomized for demo
        };
    });

    return {
        activity: filteredActivity,
        activeDaysCount,
        currentStreak,
        bestStreak,
        quizzes: filteredQuizzes,
        quizStats,
        timeEntries: filteredTime,
        totalTimeSeconds,
        dailyAverageSeconds,
        progressStats,
        mentorship: data.value.mentorship
    };
}
