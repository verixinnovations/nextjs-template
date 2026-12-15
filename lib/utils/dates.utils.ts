import * as Timeago from 'timeago.js';

export const DateFunctions = {
  formatDate(date: string | Date) {
    date = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return 'Today';
    else if (date.toDateString() === yesterday.toDateString())
      return 'Yesterday';
    else
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
  },

  formatNorminalDate(date: string | Date) {
    date = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString())
      return `Today • ${this.getTime(date)}`;
    else if (date.toDateString() === yesterday.toDateString())
      return 'Yesterday';
    else
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
  },

  getAge(date: Date | string) {
    const dob = new Date(date);
    const diff = new Date().getTime() - dob.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  },

  formatTimeAgo(date: Date | string) {
    date = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    else return Timeago.format(date);
  },

  getTime(date: string | Date) {
    const dateString = new Date(date);
    const time = dateString.toLocaleTimeString([], {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    });
    return time;
  },
};
