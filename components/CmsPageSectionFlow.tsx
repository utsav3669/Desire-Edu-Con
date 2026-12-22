import { Children, type ReactNode } from "react";

export default function CmsPageSectionFlow({
  sectionKeys, order, children,
}: { sectionKeys: string[]; order?: unknown; children: ReactNode }) {
  const nodes = Children.toArray(children);
  const renderedKeys = sectionKeys.slice(0, nodes.length);
  const saved = Array.isArray(order) ? order.filter((key): key is string => typeof key === "string" && renderedKeys.includes(key)) : [];
  const sectionOrder = [...saved, ...renderedKeys].filter((key, index, list) => list.indexOf(key) === index);
  return <main className="cms-page-order-flow">{nodes.map((node, index) => {
    const key = renderedKeys[index];
    return <div className="cms-page-order-item" key={key ?? index} style={{ order: key ? sectionOrder.indexOf(key) : index }}>{node}</div>;
  })}</main>;
}
