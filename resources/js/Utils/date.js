// resources/js/Utils/date.js
export const formatDate = (date) => {
    if (!date) return '';

    const dateStr = date instanceof Date
        ? date.toISOString()
        : String(date);

    return dateStr.split('T')[0];
};

export const formatTime = (time) => {
    if (!time) return '';
    const timeStr = String(time);
    return timeStr.length >= 5 ? timeStr.substring(0, 5) : timeStr;
};

export const formatDateTime = (datetime) => {
    if (!datetime) return '';

    const dateStr = datetime instanceof Date
        ? datetime.toISOString()
        : String(datetime);

    const [date, time = ''] = dateStr.split('T');

    if (!time) return date;

    const [hours = '00', minutes = '00'] = time.split(':');

    return `${date} ${hours}:${minutes}`;
};



export const formatDisplayDate = (date) => {
    if (!date) return '';

    const dateStr = String(date).split('T')[0];
    const [year, month, day] = dateStr.split('-');

    if (!year || !month || !day) return dateStr;

    return `${day}/${month}/${year}`;
};



export const formatCurrency = (amount, symbol = 'Rs.', decimals = 2) => {
    if (
        amount === null ||
        amount === undefined ||
        amount === '' ||
        isNaN(amount)
    ) {
        return `${symbol} 0.00`;
    }

    const formatted = Number(amount).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

    return `${symbol} ${formatted}`;
};



export const formatNumber = (num, decimals = 0) => {
    if (
        num === null ||
        num === undefined ||
        num === '' ||
        isNaN(num)
    ) {
        return '0';
    }

    return Number(num).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};



export const formatRelativeTime = (date) => {
    if (!date) return '';

    const now = new Date();
    const then = new Date(date);

    if (isNaN(then.getTime())) return '';

    const seconds = Math.floor((now - then) / 1000);

    const intervals = [
        { label: 'year', seconds: 31536000 },
        { label: 'month', seconds: 2592000 },
        { label: 'day', seconds: 86400 },
        { label: 'hour', seconds: 3600 },
        { label: 'minute', seconds: 60 },
    ];

    for (const interval of intervals) {
        const count = Math.floor(seconds / interval.seconds);

        if (count >= 1) {
            return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
        }
    }

    return 'Just now';
};



export const formatNepaliDate = (date) => {
    if (!date) return '';

    const nepaliMonths = [
        'Baisakh', 'Jestha', 'Ashadh', 'Shrawan',
        'Bhadra', 'Ashwin', 'Kartik', 'Mangsir',
        'Poush', 'Magh', 'Falgun', 'Chaitra'
    ];

    const [year, month, day] = String(date)
        .split('T')[0]
        .split('-')
        .map(Number);

    if (!year || month < 1 || month > 12 || !day) return '';

    const bsYear = year + 57;
    const bsMonth = nepaliMonths[month - 1];

    return `${day} ${bsMonth} ${bsYear}`;
};