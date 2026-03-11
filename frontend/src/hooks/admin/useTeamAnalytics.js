import { ref, computed } from 'vue';

export function useTeamAnalytics(period = ref('month'), scope = ref('all'), scopeValue = ref('')) {
    // MOCK DATA GENERATION
    const generateActivityDays = (num) => {
        return Array.from({ length: num }, (_, i) => ({
            date: new Date(Date.now() - (num - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            active: Math.floor(Math.random() * 50) + 10,
            total: 80
        }));
    };

    const activityData = computed(() => {
        const days = period.value === 'week' ? 7 : period.value === 'month' ? 30 : 365;
        return generateActivityDays(days);
    });

    const activityStats = computed(() => {
        const totals = activityData.value.map(d => d.active);
        const avg = totals.reduce((a, b) => a + b, 0) / totals.length;
        const max = Math.max(...totals);
        const min = Math.min(...totals);

        return {
            avg: Math.round(avg),
            peak: activityData.value.find(d => d.active === max)?.date,
            lowest: activityData.value.find(d => d.active === min)?.date
        };
    });

    const learningStats = ref({
        completedCourses: 142,
        materialsViewed: 856,
        completionRate: 68,
        avgScore: 82
    });

    const coursePopularity = ref([
        { id: 1, title: 'Введение в управление проектами', rate: 92, engagement: 'high' },
        { id: 2, title: 'Эффективные продажи 2024', rate: 78, engagement: 'high' },
        { id: 3, title: 'Кибербезопасность', rate: 45, engagement: 'medium' },
        { id: 4, title: 'Корпоративная культура', rate: 30, engagement: 'low' },
        { id: 5, title: 'Навыки переговоров', rate: 25, engagement: 'low' },
    ]);

    const quizScores = ref([
        { id: 1, title: 'Управление проектами', score: 88, attempts: 156 },
        { id: 2, title: 'Продажи', score: 76, attempts: 210 },
        { id: 3, title: 'Кибербезопасность', score: 85, attempts: 92 },
        { id: 4, title: 'Корпоративная культура', score: 94, attempts: 45 },
        { id: 5, title: 'Переговоры', score: 62, attempts: 38 },
    ]);

    const employeeDetails = ref([
        { id: 1, name: 'Александр Колесников', avatar: '', pos: 'Project Manager', courses: 8, score: 92, active: true },
        { id: 2, name: 'Марина Соколова', avatar: '', pos: 'Senior Sales', courses: 12, score: 88, active: true },
        { id: 3, name: 'Дмитрий Белов', avatar: '', pos: 'Accountant', courses: 4, score: 75, active: false },
        { id: 101, name: 'Елена Кузнецова', avatar: '', pos: 'HR Specialist', courses: 6, score: 95, active: true },
        { id: 102, name: 'Игорь Петров', pos: 'Junior Dev', courses: 3, score: 62, active: false }
    ]);

    return {
        activityData,
        activityStats,
        learningStats,
        coursePopularity,
        quizScores,
        employeeDetails
    };
}
