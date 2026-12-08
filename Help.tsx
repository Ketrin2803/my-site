import { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Eye,
  AlertTriangle,
  FileText,
  CheckCircle,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  icon: React.ComponentType<{ className?: string }>;
}

const faqItems: FAQItem[] = [
  {
    question: 'Как добавить новое оборудование?',
    answer: `1. Перейдите в раздел "Оборудование" через боковое меню.
2. Нажмите кнопку "Добавить оборудование" в правом верхнем углу.
3. Заполните все обязательные поля:
   - Наименование (например: Компьютер, Монитор, Принтер)
   - Инвентарный номер (уникальный идентификатор, например: INV-001)
   - Кабинет (например: Каб. 12)
   - Состояние (Исправен / Требует проверки / Неисправен)
4. Нажмите "Добавить". Оборудование появится в таблице.`,
    icon: Plus,
  },
  {
    question: 'Как изменить данные об оборудовании?',
    answer: `1. В таблице оборудования найдите нужную запись.
2. Нажмите на иконку карандаша (Редактировать) в колонке "Действия".
3. В открывшемся модальном окне измените необходимые поля.
4. Нажмите "Сохранить". Изменения применятся сразу и отобразятся в таблице.
   Примечание: Инвентарный номер должен оставаться уникальным.`,
    icon: Edit,
  },
  {
    question: 'Как создать обращение о неисправности?',
    answer: `1. Перейдите в раздел "Обращения".
2. Нажмите кнопку "Создать обращение".
3. Выберите оборудование из выпадающего списка.
4. Подробно опишите неисправность в поле "Описание неисправности".
5. Нажмите "Создать". Обращение получит статус "Новое" и появится в списке.`,
    icon: AlertTriangle,
  },
  {
    question: 'Как изменить статус обращения?',
    answer: `1. В таблице обращений найдите нужную запись.
2. Нажмите на иконку карандаша (Редактировать).
3. В поле "Статус" выберите новый статус:
   - Новое — только что созданное обращение
   - В работе — обращение обрабатывается
   - Закрыто — проблема решена
4. Нажмите "Сохранить". Статус обновится, а в истории появится запись об изменении.`,
    icon: FileText,
  },
  {
    question: 'Как найти нужное оборудование или обращение?',
    answer: `Используйте панель фильтров над таблицей:
- Поле поиска: введите название, инвентарный номер или кабинет (для оборудования) / описание (для обращений)
- Фильтр по состоянию/статусу: выберите нужное значение из выпадающего списка
- Фильтр по оборудованию (в обращениях): выберите конкретное устройство
- Сортировка: нажмите на заголовок столбца для сортировки по возрастанию/убыванию`,
    icon: Search,
  },
  {
    question: 'Что отображается в истории действий?',
    answer: `В разделе "История" фиксируются все значимые действия:
- Добавление, изменение и удаление оборудования
- Создание, изменение статуса и удаление обращений
Каждая запись содержит: тип действия, подробное описание, дату и время (с точностью до секунд).
Используйте фильтры и пагинацию для навигации по истории.`,
    icon: Clock,
  },
];

export function HelpPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Справка и инструкции</h1>
        <p className="text-gray-500 mt-1">Руководство пользователя системы учёта компьютерной техники</p>
      </div>

      {/* Quick start cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickStartCard
          title="Добавить оборудование"
          description="Зарегистрируйте новое устройство в системе"
          icon={Plus}
          color="bg-primary/10 text-primary"
        />
        <QuickStartCard
          title="Создать обращение"
          description="Сообщите о неисправности оборудования"
          icon={AlertTriangle}
          color="bg-warning/10 text-warning"
        />
        <QuickStartCard
          title="Просмотр истории"
          description="Отслеживайте все изменения в системе"
          icon={Clock}
          color="bg-success/10 text-success"
        />
      </div>

      {/* FAQ Section */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Часто задаваемые вопросы</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {faqItems.map((item, index) => (
            <FAQItemComponent
              key={index}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>

      {/* Keyboard shortcuts */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Горячие клавиши и советы</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-3">
            <h4 className="font-medium text-gray-700">Навигация</h4>
            <ul className="space-y-2 text-gray-600">
              <li><kbd className="px-2 py-1 bg-gray-100 rounded">Tab</kbd> — навигация по элементам</li>
              <li><kbd className="px-2 py-1 bg-gray-100 rounded">Enter</kbd> — подтверждение действия</li>
              <li><kbd className="px-2 py-1 bg-gray-100 rounded">Esc</kbd> — закрыть модальное окно</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-medium text-gray-700">Таблицы</h4>
            <ul className="space-y-2 text-gray-600">
              <li>Клик по заголовку — сортировка</li>
              <li>Поле поиска — мгновенная фильтрация</li>
              <li>Выпадающие списки — фильтр по статусу</li>
            </ul>
          </div>
        </div>
      </div>

      {/* System info */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">О системе</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <p className="font-medium text-gray-900">Версия: 1.0.0</p>
            <p>Технологии: React, TypeScript, Tailwind CSS, Node.js, Express, SQLite, Prisma</p>
          </div>
          <div>
            <p className="font-medium text-gray-900">Разработано в рамках учебной практики</p>
            <p>Специальность: 09.02.07 «Информационные системы и программирование»</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickStartCard({
  title,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-card border border-gray-100 hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-xl ${color} w-fit mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}

function FAQItemComponent({
  item,
  isOpen,
  onToggle,
}: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="px-6 py-4">
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-4 text-left"
        aria-expanded={isOpen}
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary flex-shrink-0">
            <item.icon className="w-5 h-5" />
          </div>
          <span className="font-medium text-gray-900 pt-1">{item.question}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
        )}
      </button>
      {isOpen && (
        <div className="mt-4 ml-10 pl-4 border-l-2 border-gray-200 animate-fade-in">
          <p className="text-gray-600 whitespace-pre-wrap">{item.answer}</p>
        </div>
      )}
    </div>
  );
}