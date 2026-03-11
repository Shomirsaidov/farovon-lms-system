/**
 * Mock data for the analytics system.
 * Contains 60 days of activity, quiz results, and time entries.
 */

const generateMockData = () => {
    const data = {
        activity: [],
        quizzes: [],
        timeEntries: [],
        progress: {
            coursesCompleted: 12,
            materialsViewed: 48,
            testsCompleted: 15
        },
        mentorship: {
            mentor: {
                name: 'Алишер Каримов',
                position: 'Senior Project Manager',
                photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop',
            },
            meetings: [
                { id: 1, date: '2026-02-15', score: 4.8, type: 'review', comment: 'Отличный прогресс в модуле Soft Skills.' },
                { id: 2, date: '2026-03-01', score: 4.5, type: 'planning', comment: 'Обсудили план на следующий месяц.' },
            ],
            upcoming: [
                { id: 3, date: '2026-03-20', time: '14:00', title: 'Фокус-сессия: Лидерство' }
            ]
        }
    };

    const today = new Date();

    // Generate 60 days of activity
    for (let i = 59; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        // Randomize score (0-20)
        // Weekend low activity
        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
        let score = Math.floor(Math.random() * 20);
        if (isWeekend) score = Math.floor(score * 0.3);

        // Ensure some streaks
        if (i < 10) score = Math.max(score, 5); // Current streak helper
        if (i > 30 && i < 45) score = Math.max(score, 8); // Past streak helper

        data.activity.push({
            date: dateStr,
            score: score,
            dayOfWeek: d.getDay() // 0 is Sunday
        });

        // Generate some time entries (video/audio in seconds)
        if (score > 5) {
            data.timeEntries.push({
                date: dateStr,
                duration_seconds: Math.floor(Math.random() * 3600) + 600, // 10m to 70m
                type: Math.random() > 0.5 ? 'video' : 'audio'
            });
        }
    }

    // Generate some quiz results
    const quizNames = [
        'Основы корпоративной этики',
        'Техника безопасности',
        'Продуктовая линейка 2024',
        'Эффективные переговоры',
        'Тайм-менеджмент',
        'Лидерство и мотивация',
        'Управление проектами'
    ];

    for (let i = 0; i < 15; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - Math.floor(Math.random() * 60));
        data.quizzes.push({
            id: i + 1,
            courseName: quizNames[Math.floor(Math.random() * quizNames.length)],
            score: Math.floor(Math.random() * 60) + 40, // 40-100%
            date: d.toISOString().split('T')[0]
        });
    }

    // Sort quizzes by date descending
    data.quizzes.sort((a, b) => new Date(b.date) - new Date(a.date));

    return data;
};

export const mockAnalyticsData = generateMockData();

export const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
        return `${hours} ч ${minutes} мин`;
    }
    return `${minutes} мин`;
};
