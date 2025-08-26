import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";

export function MapView() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <Icons.map /> Regional Insights
        </CardTitle>
        <CardDescription>
          Aggregated crop health and yield predictions by region.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-[400px] rounded-lg overflow-hidden bg-muted">
          <Image
            src="https://picsum.photos/1200/800"
            alt="Map of farm regions"
            layout="fill"
            objectFit="cover"
            className="opacity-50"
            data-ai-hint="map satellite"
          />
          <div className="absolute top-1/4 left-1/4">
            <div className="relative">
              <div className="absolute -inset-2 bg-primary/50 rounded-full animate-ping"></div>
              <Badge variant="default" className="relative bg-primary text-primary-foreground">Region A: High Yield</Badge>
            </div>
          </div>
           <div className="absolute top-1/2 left-3/4">
            <div className="relative">
              <div className="absolute -inset-2 bg-destructive/50 rounded-full animate-ping delay-500"></div>
              <Badge variant="destructive" className="relative">Region B: Pest Alert</Badge>
            </div>
          </div>
           <div className="absolute bottom-1/4 left-1/2">
            <div className="relative">
                <div className="absolute -inset-2 bg-accent/50 rounded-full animate-ping delay-1000"></div>
                <Badge className="relative bg-accent text-accent-foreground">Region C: Needs Water</Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
