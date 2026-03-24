import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../lib/api";
import { Project } from "./Dashboard";
import { ArrowLeft, Plus, Loader2, Edit, Trash2 } from "lucide-react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import ServiceModal from "../components/ServiceModal";

export interface Service {
  _id: string;
  serviceName: string;
  emailUsed: string;
  notes: string;
}

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const fetchProjectDetails = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);
      setServices(data.services);
      updateGraph(data.project, data.services);
    } catch (error) {
      console.error("Failed to fetch project details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const updateGraph = (proj: Project, srvs: Service[]) => {
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];

    // Center Project Node
    newNodes.push({
      id: "project",
      position: { x: 400, y: 300 },
      data: {
        label: (
          <div className="p-4 bg-indigo-600 text-white rounded-xl shadow-lg border-2 border-indigo-400 text-center min-w-[150px]">
            <h3 className="font-bold text-lg">{proj.name}</h3>
            <p className="text-xs opacity-80">Project Core</p>
          </div>
        ),
      },
      type: "default",
      style: { border: "none", background: "transparent", padding: 0 },
    });

    // Service Nodes
    const radius = 250;
    const angleStep = (2 * Math.PI) / (srvs.length || 1);

    srvs.forEach((srv, index) => {
      const angle = index * angleStep;
      const x = 400 + radius * Math.cos(angle);
      const y = 300 + radius * Math.sin(angle);

      newNodes.push({
        id: srv._id,
        position: { x, y },
        data: {
          label: (
            <div className="p-3 bg-zinc-800 text-white rounded-xl shadow-md border border-zinc-700 min-w-[180px]">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-sm text-indigo-300">{srv.serviceName}</span>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingService(srv);
                      setIsModalOpen(true);
                    }}
                    className="text-zinc-400 hover:text-white"
                  >
                    <Edit className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteService(srv._id);
                    }}
                    className="text-zinc-400 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-zinc-300 break-all">{srv.emailUsed}</p>
            </div>
          ),
        },
        style: { border: "none", background: "transparent", padding: 0 },
      });

      newEdges.push({
        id: `e-project-${srv._id}`,
        source: "project",
        target: srv._id,
        animated: true,
        style: { stroke: "#6366f1", strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#6366f1",
        },
      });
    });

    setNodes(newNodes);
    setEdges(newEdges);
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await api.delete(`/services/${serviceId}`);
      fetchProjectDetails();
    } catch (error) {
      console.error("Failed to delete service", error);
    }
  };

  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-white mb-2">Project not found</h2>
        <Link to="/" className="text-indigo-400 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">{project.name}</h1>
            <p className="text-sm text-zinc-400">{services.length} connected services</p>
          </div>
        </div>
        <button
          onClick={() => {
            setEditingService(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          className="bg-zinc-950"
          colorMode="dark"
        >
          <Background color="#3f3f46" gap={16} />
          <Controls className="bg-zinc-800 border-zinc-700 fill-zinc-300" />
          <MiniMap
            nodeColor={(n) => {
              if (n.id === "project") return "#4f46e5";
              return "#27272a";
            }}
            maskColor="rgba(0, 0, 0, 0.7)"
            className="bg-zinc-900 border-zinc-800"
          />
        </ReactFlow>
      </div>

      <ServiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        service={editingService}
        projectId={project._id}
        onSuccess={fetchProjectDetails}
      />
    </div>
  );
}
