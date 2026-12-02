import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

import { mensajeDeError } from "@/api/client";
import { registrarCliente } from "@/api/usuarios.service";
import { CampoFormulario } from "@/components/common/CampoFormulario";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { PATHS } from "@/routes/paths";

// ==========================================================
// ESQUEMA DE VALIDACIÓN (mismas reglas que el API)
// ==========================================================
const esquema = z
  .object({
    nombre: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres.").max(100, "Máximo 100 caracteres."),
    primerApellido: z.string().trim().min(2, "El primer apellido debe tener al menos 2 caracteres.").max(100, "Máximo 100 caracteres."),
    segundoApellido: z
      .string()
      .trim()
      .max(100, "Máximo 100 caracteres.")
      .refine((v) => v === "" || v.length >= 2, "El segundo apellido debe tener al menos 2 caracteres."),
    correo: z.string().trim().min(1, "El correo es obligatorio.").email("Ingrese un correo válido.").max(150, "Máximo 150 caracteres."),
    telefono: z
      .string()
      .trim()
      .refine((v) => v === "" || (v.length >= 8 && v.length <= 25), "El teléfono debe tener entre 8 y 25 caracteres.")
      .refine((v) => v === "" || /^[0-9+\-()\s]+$/.test(v), "El teléfono solo puede tener números, espacios, +, - y paréntesis."),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(100, "Máximo 100 caracteres.")
      .regex(/[A-Z]/, "Debe contener al menos una letra mayúscula.")
      .regex(/[a-z]/, "Debe contener al menos una letra minúscula.")
      .regex(/[0-9]/, "Debe contener al menos un número."),
    confirmarPassword: z.string().min(1, "Confirme la contraseña."),
  })
  .refine((d) => d.password === d.confirmarPassword, {
    path: ["confirmarPassword"],
    message: "Las contraseñas no coinciden.",
  });

// ==========================================================
// REGISTRO DE CLIENTES  (POST /usuarios/registro)
// Es pública, pero solo para quien NO tiene sesión: el
// Administrador y el Empleado no pueden registrar clientes.
// El rol nunca se envía; el API asigna "Cliente".
// ==========================================================
export default function RegistroPage() {
  const { autenticado, iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: { nombre: "", primerApellido: "", segundoApellido: "", correo: "", telefono: "", password: "", confirmarPassword: "" },
  });

  // Con sesión iniciada no se puede registrar a nadie
  if (autenticado) {
    return <Navigate to={PATHS.INICIO} replace />;
  }

  async function guardar(datos) {
    try {
      await registrarCliente({
        nombre: datos.nombre,
        primerApellido: datos.primerApellido,
        segundoApellido: datos.segundoApellido || null,
        correo: datos.correo,
        telefono: datos.telefono || null,
        password: datos.password,
      });
      toast.success("Cuenta creada correctamente. ¡Bienvenido!");
      // Se inicia sesión de una vez con los datos recién registrados
      await iniciarSesion(datos.correo, datos.password);
      navigate(PATHS.INICIO, { replace: true });
    } catch (error) {
      toast.error(mensajeDeError(error));
    }
  }

  return (
    <section className="flex justify-center py-6 sm:py-10">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10">
            <UserPlus className="size-6 text-primary" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Registro de clientes</CardTitle>
          <CardDescription>Cree su cuenta para consultar y dar seguimiento a sus citas. Los campos con * son obligatorios.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(guardar)} noValidate className="grid gap-4 sm:grid-cols-2">
            <CampoFormulario etiqueta="Nombre" htmlFor="nombre" obligatorio error={errors.nombre?.message}>
              <Input id="nombre" autoComplete="given-name" aria-invalid={!!errors.nombre} {...register("nombre")} />
            </CampoFormulario>
            <CampoFormulario etiqueta="Primer apellido" htmlFor="primerApellido" obligatorio error={errors.primerApellido?.message}>
              <Input id="primerApellido" aria-invalid={!!errors.primerApellido} {...register("primerApellido")} />
            </CampoFormulario>
            <CampoFormulario etiqueta="Segundo apellido" htmlFor="segundoApellido" error={errors.segundoApellido?.message}>
              <Input id="segundoApellido" aria-invalid={!!errors.segundoApellido} {...register("segundoApellido")} />
            </CampoFormulario>
            <CampoFormulario etiqueta="Teléfono" htmlFor="telefono" error={errors.telefono?.message} ayuda="Entre 8 y 25 caracteres.">
              <Input id="telefono" type="tel" autoComplete="tel" placeholder="8888-8888" aria-invalid={!!errors.telefono} {...register("telefono")} />
            </CampoFormulario>
            <CampoFormulario className="space-y-2 sm:col-span-2" etiqueta="Correo electrónico" htmlFor="correo" obligatorio error={errors.correo?.message}>
              <Input id="correo" type="email" autoComplete="email" placeholder="usuario@correo.com" aria-invalid={!!errors.correo} {...register("correo")} />
            </CampoFormulario>
            <CampoFormulario
              etiqueta="Contraseña"
              htmlFor="password"
              obligatorio
              error={errors.password?.message}
              ayuda="Mínimo 8 caracteres, con mayúscula, minúscula y número."
            >
              <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
            </CampoFormulario>
            <CampoFormulario etiqueta="Confirmar contraseña" htmlFor="confirmarPassword" obligatorio error={errors.confirmarPassword?.message}>
              <Input id="confirmarPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmarPassword} {...register("confirmarPassword")} />
            </CampoFormulario>

            <Button type="submit" className="h-10 sm:col-span-2" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <UserPlus />}
              {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            ¿Ya tiene cuenta?{" "}
            <Link to={PATHS.LOGIN} className="font-medium text-primary hover:underline">
              Inicie sesión
            </Link>
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
