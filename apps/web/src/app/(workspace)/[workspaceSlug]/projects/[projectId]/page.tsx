"use client";

import { useParams } from "next/navigation";
import { useProject } from "@/hooks/use-project";

export default function ProjectPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isPending, isError } = useProject(projectId);

    if (isPending) {
        return (
            <div className="p-6" role="status" aria-label="Loading project">
                <div className="h-6 w-48 animate-pulse rounded bg-muted" />
            </div>
        );
    }

    if (isError || !project) {
        return <p className="p-6 text-sm">Couldn’t load this project.</p>;
    }

    return (
        <section className="flex-1 overflow-y-auto p-6">
            <h1 className="text-xl font-semibold">{project.name}</h1>
        </section>
    );
}