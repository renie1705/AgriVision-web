import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/icons";

const overviewData = [
  {
    title: "Avg. Yield",
    value: "4.2 t/ha",
    icon: <Icons.sprout className="h-6 w-6 text-primary" />,
    description: "Across all crops",
  },
  {
    title: "Soil Health",
    value: "Optimal",
    icon: <Icons.leaf className="h-6 w-6 text-primary" />,
    description: "Nitrogen levels are high",
  },
  {
    title: "Weather Outlook",
    value: "Sunny",
    icon: <Icons.sun className="h-6 w-6 text-primary" />,
    description: "Next 7 days",
  },
  {
    title: "Watering Needs",
    value: "Low",
    icon: <Icons.rain className="h-6 w-6 text-primary" />,
    description: "Recent rainfall sufficient",
  },
];

export function OverviewCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {overviewData.map((item) => (
        <Card key={item.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-body">
              {item.title}
            </CardTitle>
            {item.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{item.value}</div>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
