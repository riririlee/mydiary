import { useState } from "react";

export default function CalList() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const today = new Date();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // 달력 시작일과 종료일 계산
  const firstDayOfMonth = new Date(year, month, 1);
  const startDay = new Date(firstDayOfMonth);
  startDay.setDate(1 - firstDayOfMonth.getDay());

  const lastDayOfMonth = new Date(year, month + 1, 0);
  const endDay = new Date(lastDayOfMonth);
  endDay.setDate(lastDayOfMonth.getDate() + (6 - lastDayOfMonth.getDay()));

  // 오늘 날짜와 비교 함수
  const isSameDay = (d1, d2) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  // 날짜들을 주 단위로 그룹화
  const groupDatesByWeek = (start, end) => {
    const weeks = [];
    let currentWeek = [];
    let current = new Date(start);

    while (current <= end) {
      currentWeek.push(new Date(current));
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
      current.setDate(current.getDate() + 1);
    }

    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return weeks;
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="p-4 mx-auto">
      {/* 상단 네비게이션 */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={handlePrevMonth}
          className="px-2 py-1 bg-gray-200 rounded"
        >
          ◀
        </button>
        <h2 className="text-xl font-semibold">
          {year}년 {month + 1}월
        </h2>
        <button
          onClick={handleNextMonth}
          className="px-2 py-1 bg-gray-200 rounded"
        >
          ▶
        </button>
      </div>

      {/* 달력 테이블 */}
      <table className="w-full border border-gray-300 text-center table-fixed">
        <thead>
          <tr className="bg-gray-100">
            {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
              <th key={day} className="py-2 border border-gray-300">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groupDatesByWeek(startDay, endDay).map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((day, dayIndex) => {
                const isCurrentMonth = day.getMonth() === month;
                const isSunday = dayIndex === 0;
                const isSaturday = dayIndex === 6;
                const isToday = isSameDay(day, today);

                const textColor = isSunday
                  ? "text-red-500"
                  : isSaturday
                  ? "text-blue-500"
                  : "text-black";

                // 예시용 커스텀 일정
                let customText = "";
                // if (isCurrentMonth && day.getDate() === 15) {
                //   customText = "일정 있음";
                // }
                // if (isCurrentMonth && day.getDate() === 25) {
                //   customText = "휴일";
                // }

                return (
                  <td
                    key={dayIndex}
                    className={`align-top border border-gray-200 px-2 py-2 h-24 w-24
                      ${isCurrentMonth ? "bg-white" : "bg-gray-100 text-gray-400"}`}
                  >
                    <div
                      className={`text-sm font-bold w-8 h-8 flex items-center justify-center mx-auto
                        ${isToday ? "bg-blue-600 text-white rounded-full" : textColor}`}
                    >
                      {day.getDate()}
                    </div>
                    <div className="text-xs mt-1 text-center">{customText}</div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
