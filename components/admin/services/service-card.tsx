"use client";

import type { Service } from "@/hooks/useServices";

import { Button, Switch } from "@heroui/react";
import { CalendarPlus, Link2, Pencil, Star, Trash2 } from "lucide-react";

const icon = "h-[18px] w-[18px]";

/** One treatment in the admin list: what it is, whether it shows, actions. */
export function ServiceCard({
  service,
  onToggleActive,
  onToggleFeatured,
  onEdit,
  onDelete,
  onCopyPage,
  onCopyBooking,
}: {
  service: Service;
  onToggleActive: () => void;
  onToggleFeatured: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopyPage: () => void;
  onCopyBooking: () => void;
}) {
  const active = service.is_active !== false;
  const facts = [
    `${service.duration || 0} min`,
    service.downtime_days > 0 &&
      `${service.downtime_days} ${service.downtime_days === 1 ? "day" : "days"} downtime`,
    service.results_duration_weeks &&
      `Lasts ${service.results_duration_weeks} weeks`,
    service.requires_consultation && "Consultation first",
  ].filter(Boolean);
  const actions = [
    {
      label: service.is_featured
        ? "Remove from favourites"
        : "Add to favourites",
      icon: (
        <Star
          className={`${icon} ${service.is_featured ? "fill-current" : ""}`}
        />
      ),
      onPress: onToggleFeatured,
    },
    {
      label: "Copy page link",
      icon: <Link2 className={icon} />,
      onPress: onCopyPage,
      off: !active,
    },
    {
      label: "Copy booking link",
      icon: <CalendarPlus className={icon} />,
      onPress: onCopyBooking,
      off: !active,
    },
    { label: "Edit", icon: <Pencil className={icon} />, onPress: onEdit },
    {
      label: "Delete",
      icon: <Trash2 className={icon} />,
      onPress: onDelete,
      danger: true,
    },
  ];

  return (
    <article
      className={`flex min-w-0 flex-col rounded-3xl p-4 transition-colors sm:p-5 ${active ? "bg-white dark:bg-gray-800" : "bg-egp-beige-lighter dark:bg-gray-800/50"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 break-words text-[17px] font-medium leading-snug">
            {service.name}
          </h3>
          <p className="m-0 text-sm text-gray-600 dark:text-gray-300">
            {service.category.name}
          </p>
        </div>
        <p className="m-0 shrink-0 text-lg font-medium tabular-nums">
          £{service.price || 0}
        </p>
      </div>
      <p className="m-0 mt-1.5 line-clamp-2 text-sm leading-snug text-gray-600 dark:text-gray-300">
        {service.description || "No description yet"}
      </p>
      <p className="m-0 mt-1.5 text-sm">{facts.join(", ")}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-2">
        <Switch
          classNames={{ label: "text-sm" }}
          isSelected={active}
          size="sm"
          onValueChange={onToggleActive}
        >
          {active ? "On website" : "Hidden"}
        </Switch>
        <div className="-mr-2 flex">
          {actions.map((action) => (
            <Button
              key={action.label}
              isIconOnly
              aria-label={`${action.label}: ${service.name}`}
              className={`h-11 w-10 min-w-10 sm:w-11 ${action.danger ? "text-danger" : ""}`}
              isDisabled={action.off}
              radius="full"
              title={action.label}
              variant="light"
              onPress={action.onPress}
            >
              {action.icon}
            </Button>
          ))}
        </div>
      </div>
    </article>
  );
}
